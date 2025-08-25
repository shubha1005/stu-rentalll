import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// Haversine Formula
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

// Helper to fly map
function FlyToLocation({ coords }) {
  const map = useMap();
  if (coords) {
    map.flyTo([coords.lat, coords.lng], 14);
  }
  return null;
}

function BudgetPlanner() {
  const location = useLocation();
  const selectedProperties =
    location.state?.properties || location.state?.selectedProperties || [];

  const [dest, setDest] = useState(null);
  const [searchQ, setSearchQ] = useState("");

  // Expenses
  const [food, setFood] = useState("");
  const [utilities, setUtilities] = useState("");
  const [personal, setPersonal] = useState("");
  const [mode, setMode] = useState("driving");

  // Fetch coordinates when button pressed
  const fetchCoords = async () => {
    if (!searchQ.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQ
        )}, India`
      );
      const data = await res.json();
      if (data.length > 0) {
        setDest({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
      } else {
        alert("Location not found");
      }
    } catch (err) {
      console.error("❌ Error fetching location:", err);
    }
  };

  // Travel time & cost
  const getTravelData = (distanceKm) => {
    let speed, costPerKm;
    if (mode === "walking") {
      speed = 5;
      costPerKm = 0;
    } else if (mode === "driving") {
      speed = 30;
      costPerKm = 10;
    } else {
      speed = 25;
      costPerKm = 5;
    }
    const time = (distanceKm / speed) * 60;
    const cost = distanceKm * costPerKm * 2 * 22; // round trip * 22 days
    return { time: time.toFixed(0), cost: Math.round(cost) };
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">📊 Budget Planner</h2>

      {/* Searchbar + Button */}
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="Enter your college / workplace"
          className="border p-2 rounded w-full"
        />
        <button
          onClick={fetchCoords}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Set Destination
        </button>
      </div>

      {/* Map */}
      <MapContainer
        center={[19.076, 72.8777]}
        zoom={12}
        style={{ height: "350px", marginBottom: "1rem" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {dest && <FlyToLocation coords={dest} />}
        {dest && (
          <Marker
            position={[dest.lat, dest.lng]}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const pos = marker.getLatLng();
                setDest({ lat: pos.lat, lng: pos.lng });
              },
            }}
          >
            <Popup>🎯 Destination (drag to adjust)</Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Selected Properties */}
      <h3 className="text-lg font-semibold">📍 Selected Properties</h3>
      {selectedProperties.length === 0 ? (
        <p className="text-gray-500">No properties selected yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 my-4">
          {selectedProperties.map((p) => {
            let distance = dest
              ? getDistance(
                  dest.lat,
                  dest.lng,
                  p.location.coordinates[1],
                  p.location.coordinates[0]
                )
              : null;
            let travel = distance ? getTravelData(distance) : null;
            let total =
              (p.rent || 0) +
              (travel?.cost || 0) +
              (parseInt(food) || 0) +
              (parseInt(utilities) || 0) +
              (parseInt(personal) || 0);

            return (
              <div key={p._id} className="p-4 border rounded shadow">
                <h4 className="font-bold">{p.title}</h4>
                <p>{p.address}</p>
                <p>💰 Rent: ₹{p.rent}</p>
                {distance && (
                  <>
                    <p>📏 Distance: {distance} km</p>
                    <p>🕒 Travel Time: {travel.time} min</p>
                    <p>🚌 Travel Cost: ₹{travel.cost}/month</p>
                  </>
                )}
                <p>🍴 Food: ₹{food || 0}</p>
                <p>💡 Utilities: ₹{utilities || 0}</p>
                <p>🎉 Personal: ₹{personal || 0}</p>
                <p className="font-semibold mt-2">
                  ✅ Total Monthly: ₹{total}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Expense Inputs */}
      <div className="grid md:grid-cols-2 gap-2">
        <input
          type="number"
          placeholder="Food Expense"
          value={food}
          onChange={(e) => setFood(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="number"
          placeholder="Utilities"
          value={utilities}
          onChange={(e) => setUtilities(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="number"
          placeholder="Personal Expense"
          value={personal}
          onChange={(e) => setPersonal(e.target.value)}
          className="border p-2 rounded"
        />
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="walking">🚶 Walking</option>
          <option value="driving">🚗 Driving</option>
          <option value="public">🚌 Public Transport</option>
        </select>
      </div>
    </div>
  );
}

export default BudgetPlanner;









// import React, { useState } from "react";
// import { useLocation } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // ✅ Haversine Formula
// function getDistance(lat1, lon1, lat2, lon2) {
//   const R = 6371;
//   const dLat = (lat2 - lat1) * Math.PI / 180;
//   const dLon = (lon2 - lon1) * Math.PI / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(lat1 * Math.PI / 180) *
//       Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon / 2) ** 2;
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return (R * c).toFixed(2);
// }

// // ✅ Allow user to click map to set destination
// function LocationMarker({ setDest }) {
//   useMapEvents({
//     click(e) {
//       setDest({ lat: e.latlng.lat, lng: e.latlng.lng });
//     },
//   });
//   return null;
// }

// function BudgetPlanner() {
//   const location = useLocation();
//   const selectedProperties = location.state?.properties || location.state?.selectedProperties || [];

//   const [dest, setDest] = useState(null);
//   const [address, setAddress] = useState(""); // sirf label

//   // Expense Inputs
//   const [food, setFood] = useState("");
//   const [utilities, setUtilities] = useState("");
//   const [personal, setPersonal] = useState("");
//   const [mode, setMode] = useState("driving");

//   // ✅ Travel Time + Cost Logic
//   const getTravelData = (distanceKm) => {
//     let speed, costPerKm;
//     if (mode === "walking") {
//       speed = 5; costPerKm = 0;
//     } else if (mode === "driving") {
//       speed = 30; costPerKm = 10;
//     } else {
//       speed = 25; costPerKm = 5;
//     }
//     const time = (distanceKm / speed) * 60;
//     const cost = distanceKm * costPerKm * 2 * 22;
//     return { time: time.toFixed(0), cost: Math.round(cost) };
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">📊 Budget Planner</h2>

//       {/* Destination Input */}
//       <div className="mb-4 flex gap-2">
//         <input
//           type="text"
//           placeholder="Enter destination name (label only)"
//           value={address}
//           onChange={(e) => setAddress(e.target.value)}
//           className="border p-2 rounded w-full"
//         />
//         <button
//           onClick={() => alert("📍 Now click OR drag marker on map to set destination")}
//           className="px-4 py-2 bg-blue-600 text-white rounded"
//         >
//           Set on Map
//         </button>
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[19.076, 72.8777]}
//         zoom={12}
//         style={{ height: "350px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         <LocationMarker setDest={setDest} />
//         {dest && (
//           <Marker
//             position={[dest.lat, dest.lng]}
//             draggable={true}
//             eventHandlers={{
//               dragend: (e) => {
//                 const newLatLng = e.target.getLatLng();
//                 setDest({ lat: newLatLng.lat, lng: newLatLng.lng });
//               },
//             }}
//           >
//             <Popup>🎯 {address || "Destination"}</Popup>
//           </Marker>
//         )}
//       </MapContainer>

//       {/* Selected Properties */}
//       <h3 className="text-lg font-semibold">📍 Selected Properties</h3>
//       {selectedProperties.length === 0 ? (
//         <p className="text-gray-500">No properties selected yet.</p>
//       ) : (
//         <div className="grid md:grid-cols-2 gap-4 my-4">
//           {selectedProperties.map((p) => {
//             let distance = dest
//               ? getDistance(dest.lat, dest.lng, p.location.coordinates[1], p.location.coordinates[0])
//               : null;
//             let travel = distance ? getTravelData(distance) : null;
//             let total =
//               (p.rent || 0) +
//               (travel?.cost || 0) +
//               (parseInt(food) || 0) +
//               (parseInt(utilities) || 0) +
//               (parseInt(personal) || 0);

//             return (
//               <div key={p._id} className="p-4 border rounded shadow">
//                 <h4 className="font-bold">{p.title}</h4>
//                 <p>{p.address}</p>
//                 <p>💰 Rent: ₹{p.rent}</p>
//                 {distance && (
//                   <>
//                     <p>📏 Distance: {distance} km</p>
//                     <p>🕒 Travel Time: {travel.time} min</p>
//                     <p>🚌 Travel Cost: ₹{travel.cost}/month</p>
//                   </>
//                 )}
//                 <p>🍴 Food: ₹{food || 0}</p>
//                 <p>💡 Utilities: ₹{utilities || 0}</p>
//                 <p>🎉 Personal: ₹{personal || 0}</p>
//                 <p className="font-semibold mt-2">
//                   ✅ Total Monthly: ₹{total}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Expense Inputs */}
//       <div className="grid md:grid-cols-2 gap-2">
//         <input type="number" placeholder="Food" value={food} onChange={(e) => setFood(e.target.value)} className="border p-2 rounded" />
//         <input type="number" placeholder="Utilities" value={utilities} onChange={(e) => setUtilities(e.target.value)} className="border p-2 rounded" />
//         <input type="number" placeholder="Personal" value={personal} onChange={(e) => setPersonal(e.target.value)} className="border p-2 rounded" />
//         <select value={mode} onChange={(e) => setMode(e.target.value)} className="border p-2 rounded">
//           <option value="walking">🚶 Walking</option>
//           <option value="driving">🚗 Driving</option>
//           <option value="public">🚌 Public Transport</option>
//         </select>
//       </div>
//     </div>
//   );
// }

// export default BudgetPlanner;










// import React, { useState } from "react";
// import { useLocation } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// /* ---------------- Haversine (number return) ---------------- */
// function getDistance(lat1, lon1, lat2, lon2) {
//   const R = 6371;
//   const dLat = (lat2 - lat1) * Math.PI / 180;
//   const dLon = (lon2 - lon1) * Math.PI / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(lat1 * Math.PI / 180) *
//       Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon / 2) ** 2;
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return Number((R * c).toFixed(2)); // ✅ number (not string)
// }

// /* ---------------- Fly helper ---------------- */
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   return null;
// }

// export default function BudgetPlanner() {
//   const location = useLocation();

//   // ✅ accept both keys to be safe
//   const selectedProperties =
//     location.state?.properties ||
//     location.state?.selectedProperties ||
//     [];

//   /* -------- Destination search state -------- */
//   const [dest, setDest] = useState(null);
//   const [searchQ, setSearchQ] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   /* -------- Expenses state (numbers) -------- */
//   const [food, setFood] = useState(0);
//   const [utilities, setUtilities] = useState(0);
//   const [personal, setPersonal] = useState(0);
//   const [mode, setMode] = useState("driving");

//   /* -------- Search with Nominatim -------- */
//   const handleSearch = async (q) => {
//     setSearchQ(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
//           q + ", India"
//         )}`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (e) {
//       console.error("Search failed", e);
//     }
//   };

//   const handleSelect = (sug) => {
//     setDest({ lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) });
//     setSearchQ(sug.display_name);
//     setSuggestions([]);
//   };

//   /* -------- Travel approx (per month) -------- */
//   const getTravelData = (distanceKm) => {
//     let speed, costPerKm;
//     if (mode === "walking") {
//       speed = 5;
//       costPerKm = 0;
//     } else if (mode === "driving") {
//       speed = 30;
//       costPerKm = 10;
//     } else {
//       speed = 25;
//       costPerKm = 5;
//     }
//     const timeMin = (distanceKm / speed) * 60;
//     const costMonth = distanceKm * costPerKm * 2 * 22; // up-down, 22 days
//     return { time: Math.round(timeMin), cost: Math.round(costMonth) };
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">📊 Budget Planner</h2>

//       {/* 🔎 Searchbar for destination */}
//       <div className="mb-2 relative">
//         <input
//           value={searchQ}
//           onChange={(e) => handleSearch(e.target.value)}
//           placeholder="Enter your college / workplace address"
//           className="border p-2 w-full rounded"
//         />
//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full z-10 rounded shadow max-h-40 overflow-y-auto">
//             {suggestions.map((s, i) => (
//               <li
//                 key={i}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelect(s)}
//               >
//                 {s.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* 🗺️ Map */}
//       <MapContainer
//         center={[19.076, 72.8777]}
//         zoom={12}
//         style={{ height: "350px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         {dest && <FlyToLocation coords={dest} />}

//         {dest && (
//           <Marker position={[dest.lat, dest.lng]}>
//             <Popup>🎯 Destination</Popup>
//           </Marker>
//         )}

//         {/* ✅ show selected property markers */}
//         {selectedProperties.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent}
//               <br />
//               {p.address}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* 📍 Selected properties */}
//       <h3 className="text-lg font-semibold">📍 Selected Properties</h3>
//       {selectedProperties.length === 0 ? (
//         <p className="text-gray-500">No properties selected yet.</p>
//       ) : (
//         <div className="grid md:grid-cols-2 gap-4 my-4">
//           {selectedProperties.map((p) => {
//             const distance = dest
//               ? getDistance(
//                   dest.lat,
//                   dest.lng,
//                   p.location.coordinates[1],
//                   p.location.coordinates[0]
//                 )
//               : null;

//             const travel = distance ? getTravelData(distance) : null;

//             const total =
//               Number(p.rent || 0) +
//               Number(travel?.cost || 0) +
//               Number(food || 0) +
//               Number(utilities || 0) +
//               Number(personal || 0);

//             return (
//               <div key={p._id} className="p-4 border rounded shadow">
//                 <h4 className="font-bold">{p.title}</h4>
//                 <p className="text-sm text-gray-600">{p.address}</p>
//                 <p>💰 Rent: ₹{p.rent}</p>

//                 {distance !== null && (
//                   <>
//                     <p>📏 Distance: {distance} km</p>
//                     <p>🕒 Travel Time: {travel.time} min</p>
//                     <p>🚌 Travel Cost: ₹{travel.cost}/month</p>
//                   </>
//                 )}

//                 <p>🍴 Food: ₹{Number(food) || 0}</p>
//                 <p>💡 Utilities: ₹{Number(utilities) || 0}</p>
//                 <p>🎉 Personal: ₹{Number(personal) || 0}</p>

//                 <p className="font-semibold mt-2">
//                   ✅ Total Monthly: ₹{total}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* 💸 Expense inputs */}
//       <div className="grid md:grid-cols-2 gap-2">
//         <input
//           type="number"
//           placeholder="Food Expense"
//           value={food}
//           onChange={(e) => setFood(Number(e.target.value || 0))}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Utilities"
//           value={utilities}
//           onChange={(e) => setUtilities(Number(e.target.value || 0))}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Personal Expense"
//           value={personal}
//           onChange={(e) => setPersonal(Number(e.target.value || 0))}
//           className="border p-2 rounded"
//         />
//         <select
//           value={mode}
//           onChange={(e) => setMode(e.target.value)}
//           className="border p-2 rounded"
//         >
//           <option value="walking">🚶 Walking</option>
//           <option value="driving">🚗 Driving</option>
//           <option value="public">🚌 Public Transport</option>
//         </select>
//       </div>
//     </div>
//   );
// }







// import React, { useState } from "react";
// import { useLocation } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // 🔹 Haversine Formula
// function getDistance(lat1, lon1, lat2, lon2) {
//   const R = 6371;
//   const dLat = (lat2 - lat1) * Math.PI / 180;
//   const dLon = (lon2 - lon1) * Math.PI / 180;
//   const a =
//     Math.sin(dLat / 2) ** 2 +
//     Math.cos(lat1 * Math.PI / 180) *
//       Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon / 2) ** 2;
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return (R * c).toFixed(2);
// }

// // 🔹 Helper for map fly
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) {
//     map.flyTo([coords.lat, coords.lng], 14);
//   }
//   return null;
// }

// function BudgetPlanner() {
//   const location = useLocation();
//   const selectedProperties = location.state?.selectedProperties || [];

//   // Destination (college/workplace)
//   const [dest, setDest] = useState(null);
//   const [searchQ, setSearchQ] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   // Expense Inputs
//   const [food, setFood] = useState("");
//   const [utilities, setUtilities] = useState("");
//   const [personal, setPersonal] = useState("");
//   const [mode, setMode] = useState("driving");

//   // Search location API
//   const handleSearch = async (q) => {
//     setSearchQ(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     const res = await fetch(
//       `https://nominatim.openstreetmap.org/search?format=json&q=${q}, India`
//     );
//     const data = await res.json();
//     setSuggestions(data);
//   };

//   const handleSelect = (sug) => {
//     setDest({ lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) });
//     setSearchQ(sug.display_name);
//     setSuggestions([]);
//   };

//   // Travel time/cost approx
//   const getTravelData = (distanceKm) => {
//     let speed, costPerKm;
//     if (mode === "walking") {
//       speed = 5; // km/h
//       costPerKm = 0;
//     } else if (mode === "driving") {
//       speed = 30;
//       costPerKm = 10; // Rs/km approx fuel
//     } else {
//       speed = 25;
//       costPerKm = 5; // train/bus
//     }

//     const time = (distanceKm / speed) * 60; // in minutes
//     const cost = distanceKm * costPerKm * 2 * 22; // round trip * 22 days/month
//     return { time: time.toFixed(0), cost: Math.round(cost) };
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">📊 Budget Planner</h2>

//       {/* Searchbar for destination */}
//       <div className="mb-2 relative">
//         <input
//           value={searchQ}
//           onChange={(e) => handleSearch(e.target.value)}
//           placeholder="Enter your college / workplace address"
//           className="border p-2 w-full rounded"
//         />
//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full z-10 rounded shadow max-h-40 overflow-y-auto">
//             {suggestions.map((s, i) => (
//               <li
//                 key={i}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelect(s)}
//               >
//                 {s.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[19.076, 72.8777]}
//         zoom={12}
//         style={{ height: "350px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         {dest && <FlyToLocation coords={dest} />}
//         {dest && (
//           <Marker position={[dest.lat, dest.lng]}>
//             <Popup>🎯 Destination</Popup>
//           </Marker>
//         )}
//       </MapContainer>

//       {/* Selected properties */}
//       <h3 className="text-lg font-semibold">📍 Selected Properties</h3>
//       {selectedProperties.length === 0 ? (
//         <p className="text-gray-500">No properties selected yet.</p>
//       ) : (
//         <div className="grid md:grid-cols-2 gap-4 my-4">
//           {selectedProperties.map((p) => {
//             let distance = dest
//               ? getDistance(
//                   dest.lat,
//                   dest.lng,
//                   p.location.coordinates[1],
//                   p.location.coordinates[0]
//                 )
//               : null;
//             let travel = distance ? getTravelData(distance) : null;
//             let total =
//               (p.rent || 0) +
//               (travel?.cost || 0) +
//               (parseInt(food) || 0) +
//               (parseInt(utilities) || 0) +
//               (parseInt(personal) || 0);

//             return (
//               <div key={p._id} className="p-4 border rounded shadow">
//                 <h4 className="font-bold">{p.title}</h4>
//                 <p>{p.address}</p>
//                 <p>💰 Rent: ₹{p.rent}</p>
//                 {distance && (
//                   <>
//                     <p>📏 Distance: {distance} km</p>
//                     <p>🕒 Travel Time: {travel.time} min</p>
//                     <p>🚌 Travel Cost: ₹{travel.cost}/month</p>
//                   </>
//                 )}
//                 <p>🍴 Food: ₹{food || 0}</p>
//                 <p>💡 Utilities: ₹{utilities || 0}</p>
//                 <p>🎉 Personal: ₹{personal || 0}</p>
//                 <p className="font-semibold mt-2">
//                   ✅ Total Monthly: ₹{total}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* Expense inputs */}
//       <div className="grid md:grid-cols-2 gap-2">
//         <input
//           type="number"
//           placeholder="Food Expense"
//           value={food}
//           onChange={(e) => setFood(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Utilities"
//           value={utilities}
//           onChange={(e) => setUtilities(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <input
//           type="number"
//           placeholder="Personal Expense"
//           value={personal}
//           onChange={(e) => setPersonal(e.target.value)}
//           className="border p-2 rounded"
//         />
//         <select
//           value={mode}
//           onChange={(e) => setMode(e.target.value)}
//           className="border p-2 rounded"
//         >
//           <option value="walking">🚶 Walking</option>
//           <option value="driving">🚗 Driving</option>
//           <option value="public">🚌 Public Transport</option>
//         </select>
//       </div>
//     </div>
//   );
// }

// export default BudgetPlanner;
