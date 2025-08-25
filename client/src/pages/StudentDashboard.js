// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// // Haversine formula to calculate distance in KM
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

// // Helper to move map programmatically
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   useEffect(() => {
//     if (coords) map.flyTo([coords.lat, coords.lng], 14);
//   }, [coords, map]);
//   return null;
// }

// function StudentDashboard() {
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");
//   const [userLoc, setUserLoc] = useState(null);

//   // Location search
//   const [locSearch, setLocSearch] = useState("");
//   const [suggestions, setSuggestions] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // ✅ Filters & Distance
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
//     if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

//     if (userLoc) {
//       list = list.map((p) => {
//         const dist = getDistance(
//           userLoc.lat,
//           userLoc.lng,
//           p.location.coordinates[1],
//           p.location.coordinates[0]
//         );
//         return { ...p, distance: dist };
//       });
//       list.sort((a, b) => a.distance - b.distance);
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties, userLoc]);

//   // 🌍 Fetch suggestions from Nominatim
//   const handleLocationSearch = async (q) => {
//     setLocSearch(q);
//     if (q.length < 3) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
//       );
//       const data = await res.json();
//       setSuggestions(data);
//     } catch (err) {
//       console.error("❌ Location search failed:", err);
//     }
//   };

//   // Select suggestion → set reference location
//   const handleSelectSuggestion = (sug) => {
//     const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
//     setUserLoc(coords);
//     setLocSearch(sug.display_name);
//     setSuggestions([]);
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

// {/* Location Search Box */}
// <div className="mb-4 relative">
//   <form
//     onSubmit={(e) => {
//       e.preventDefault();
//       if (suggestions.length > 0) {
//         handleSelectSuggestion(suggestions[0]); // pick first suggestion
//       }
//     }}
//     className="flex gap-2"
//   >
//     <input
//       type="text"
//       placeholder="Search location/college/station..."
//       value={locSearch}
//       onChange={(e) => handleLocationSearch(e.target.value)}
//       className="border p-2 rounded w-full"
//     />
//     <button
//       type="submit"
//       className="px-4 py-2 bg-blue-600 text-white rounded"
//     >
//       Search
//     </button>
//   </form>

//   {suggestions.length > 0 && (
//     <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//       {suggestions.map((sug, idx) => (
//         <li
//           key={idx}
//           className="p-2 hover:bg-gray-100 cursor-pointer"
//           onClick={() => handleSelectSuggestion(sug)}
//         >
//           {sug.display_name}
//         </li>
//       ))}
//     </ul>
//   )}
// </div>


//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {/* Move map when user selects a location */}
//         {userLoc && <FlyToLocation coords={userLoc} />}

//         {/* Reference marker */}
//         {userLoc && (
//           <Marker position={[userLoc.lat, userLoc.lng]}>
//             <Popup>📍 Your chosen location</Popup>
//           </Marker>
//         )}

//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//               {p.distance && <><br />📍 {p.distance} km away</>}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p>
//               <strong>₹{p.rent}</strong> /month
//             </p>
//             <p className="text-sm text-gray-600">{p.address}</p>
//             {p.distance && (
//               <p className="text-blue-600">📍 {p.distance} km from your location</p>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default StudentDashboard;






import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";   // ✅ added
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// Haversine formula to calculate distance in KM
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

// Helper to move map programmatically
function FlyToLocation({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo([coords.lat, coords.lng], 14);
  }, [coords, map]);
  return null;
}

function StudentDashboard() {
  const navigate = useNavigate();   // ✅
  const [properties, setProperties] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // Filters
  const [searchQ, setSearchQ] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [userLoc, setUserLoc] = useState(null);

  // Location search
  const [locSearch, setLocSearch] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  // ✅ new state for selected properties
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/properties/approved");
        setProperties(res.data);
        setFiltered(res.data);
      } catch (err) {
        console.error("❌ Error fetching properties:", err);
      }
    };
    fetchProperties();
  }, []);

  // ✅ toggle select function
  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ✅ go to budget planner
const goToPlanner = () => {
  // `filtered` = list of property objects after search/filter
  const selectedProps = filtered.filter(p => selected.includes(p._id));
  navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
};

  // ✅ Filters & Distance
  useEffect(() => {
    let list = [...properties];

    if (searchQ.trim()) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
          p.address.toLowerCase().includes(searchQ.toLowerCase())
      );
    }

    if (minRent) list = list.filter((p) => p.rent >= Number(minRent));
    if (maxRent) list = list.filter((p) => p.rent <= Number(maxRent));

    if (userLoc) {
      list = list.map((p) => {
        const dist = getDistance(
          userLoc.lat,
          userLoc.lng,
          p.location.coordinates[1],
          p.location.coordinates[0]
        );
        return { ...p, distance: dist };
      });
      list.sort((a, b) => a.distance - b.distance);
    }

    setFiltered(list);
  }, [searchQ, minRent, maxRent, properties, userLoc]);

  // 🌍 Fetch suggestions from Nominatim
  const handleLocationSearch = async (q) => {
    setLocSearch(q);
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${q}, Mumbai`
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.error("❌ Location search failed:", err);
    }
  };

  // Select suggestion → set reference location
  const handleSelectSuggestion = (sug) => {
    const coords = { lat: parseFloat(sug.lat), lng: parseFloat(sug.lon) };
    setUserLoc(coords);
    setLocSearch(sug.display_name);
    setSuggestions([]);
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

      {/* Filters */}
      <div className="mb-4 flex flex-col md:flex-row gap-2">
        <input
          type="text"
          placeholder="Search by title or address..."
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          className="border p-2 rounded w-full md:w-1/3"
        />
        <input
          type="number"
          placeholder="Min Rent"
          value={minRent}
          onChange={(e) => setMinRent(e.target.value)}
          className="border p-2 rounded w-full md:w-1/6"
        />
        <input
          type="number"
          placeholder="Max Rent"
          value={maxRent}
          onChange={(e) => setMaxRent(e.target.value)}
          className="border p-2 rounded w-full md:w-1/6"
        />
      </div>

      {/* Location Search Box */}
      <div className="mb-4 relative">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (suggestions.length > 0) {
              handleSelectSuggestion(suggestions[0]); // pick first suggestion
            }
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Search location/college/station..."
            value={locSearch}
            onChange={(e) => handleLocationSearch(e.target.value)}
            className="border p-2 rounded w-full"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Search
          </button>
        </form>

        {suggestions.length > 0 && (
          <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
            {suggestions.map((sug, idx) => (
              <li
                key={idx}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => handleSelectSuggestion(sug)}
              >
                {sug.display_name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Map */}
      <MapContainer
        center={[18.5204, 73.8567]}
        zoom={12}
        style={{ height: "400px", marginBottom: "1rem" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {userLoc && <FlyToLocation coords={userLoc} />}
        {userLoc && (
          <Marker position={[userLoc.lat, userLoc.lng]}>
            <Popup>📍 Your chosen location</Popup>
          </Marker>
        )}

        {filtered.map((p) => (
          <Marker
            key={p._id}
            position={[p.location.coordinates[1], p.location.coordinates[0]]}
          >
            <Popup>
              <strong>{p.title}</strong>
              <br />
              ₹{p.rent} - {p.address}
              {p.distance && <><br />📍 {p.distance} km away</>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((p) => (
          <div key={p._id} className="border p-4 rounded shadow">
            <h3 className="text-xl font-semibold">{p.title}</h3>
            <p>{p.description}</p>
            <p>
              <strong>₹{p.rent}</strong> /month
            </p>
            <p className="text-sm text-gray-600">{p.address}</p>
            {p.distance && (
              <p className="text-blue-600">📍 {p.distance} km from your location</p>
            )}

            {/* ✅ selection checkbox */}
            <div className="mt-2">
              <label>
                <input
                  type="checkbox"
                  checked={selected.includes(p._id)}
                  onChange={() => toggleSelect(p._id)}
                />{" "}
                Compare
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* ✅ Compare button */}
      {selected.length >= 2 && (
        <div className="mt-4">
          <button
            onClick={goToPlanner}
            className="px-6 py-2 bg-green-600 text-white rounded"
          >
            Compare in Budget Planner ({selected.length})
          </button>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;








// import React, { useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// const FALLBACK_IMG =
//   "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?q=80&w=1600&auto=format&fit=crop"; // placeholder

// export default function StudentDashboard() {
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [selected, setSelected] = useState(null); // modal

//   // filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");

//   // fetch verified/approved properties
//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data || []);
//         setFiltered(res.data || []);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // apply filters
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       const q = searchQ.toLowerCase();
//       list = list.filter(
//         (p) =>
//           (p.title || "").toLowerCase().includes(q) ||
//           (p.address || "").toLowerCase().includes(q)
//       );
//     }
//     if (minRent) list = list.filter((p) => Number(p.rent) >= Number(minRent));
//     if (maxRent) list = list.filter((p) => Number(p.rent) <= Number(maxRent));

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties]);

//   // map center (use first property or fallback to Pune)
//   const mapCenter = useMemo(() => {
//     if (filtered.length > 0 && filtered[0]?.location?.coordinates?.length === 2) {
//       const [lng, lat] = filtered[0].location.coordinates;
//       return [lat, lng];
//     }
//     return [18.5204, 73.8567]; // fallback
//   }, [filtered]);

//   return (
//     <div className="max-w-7xl mx-auto px-4 py-6">
//       {/* header */}
//       <div className="flex items-center gap-3 mb-5">
//         <span className="text-3xl">🏡</span>
//         <h2 className="text-3xl font-bold">Available Rentals</h2>
//       </div>

//       {/* filters */}
//       <div className="flex flex-col md:flex-row gap-3 mb-5">
//         <input
//           type="text"
//           placeholder="Search by title or address…"
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border w-full md:flex-1 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border w-full md:w-40 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border w-full md:w-40 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
//         />
//       </div>

//       {/* map */}
//       <div className="rounded-2xl overflow-hidden shadow-lg mb-8">
//         <MapContainer center={mapCenter} zoom={12} style={{ height: 420 }}>
//           <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//           {filtered.map((p) => {
//             const coords = p?.location?.coordinates;
//             if (!coords || coords.length !== 2) return null;
//             const [lng, lat] = coords;
//             return (
//               <Marker key={p._id} position={[lat, lng]}>
//                 <Popup>
//                   <strong>{p.title}</strong>
//                   <br />
//                   ₹{Number(p.rent).toLocaleString("en-IN")} /month
//                   <br />
//                   {p.address}
//                 </Popup>
//               </Marker>
//             );
//           })}
//         </MapContainer>
//       </div>

//       {/* big cards grid */}
//       <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
//         {filtered.map((p) => (
//           <div
//             key={p._id}
//             className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer border"
//             onClick={() => setSelected(p)}
//           >
//             {/* image */}
//             <div className="relative h-56 w-full overflow-hidden">
//               <img
//                 src={p.imageUrl || FALLBACK_IMG}
//                 alt={p.title}
//                 className="h-full w-full object-cover transform group-hover:scale-105 transition-transform duration-500"
//               />
//               {p.verified && (
//                 <span className="absolute top-3 left-3 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
//                   Verified
//                 </span>
//               )}
//             </div>

//             {/* content */}
//             <div className="p-4">
//               <h3 className="text-xl font-semibold mb-1">{p.title}</h3>
//               <p className="text-gray-600 line-clamp-2">{p.description}</p>

//               <div className="mt-3 flex items-end justify-between">
//                 <div>
//                   <div className="text-lg font-bold text-green-600">
//                     ₹{Number(p.rent).toLocaleString("en-IN")}
//                     <span className="text-sm font-medium text-gray-600"> /month</span>
//                   </div>
//                   <div className="text-sm text-gray-500 truncate max-w-[18rem]">
//                     {p.address}
//                   </div>
//                 </div>
//                 <button
//                   className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setSelected(p);
//                   }}
//                 >
//                   View
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* modal */}
//       {selected && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center"
//           aria-modal="true"
//           role="dialog"
//         >
//           {/* backdrop */}
//           <div
//             className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-100 transition-opacity"
//             onClick={() => setSelected(null)}
//           />

//           {/* dialog */}
//           <div className="relative z-10 w-[94%] md:w-[820px] bg-white rounded-2xl shadow-2xl overflow-hidden">
//             {/* header */}
//             <div className="flex items-center justify-between px-5 py-3 border-b">
//               <h3 className="text-xl font-semibold">{selected.title}</h3>
//               <button
//                 onClick={() => setSelected(null)}
//                 className="h-9 w-9 rounded-full hover:bg-gray-100 grid place-items-center"
//                 title="Close"
//               >
//                 ✕
//               </button>
//             </div>

//             {/* body */}
//             <div className="p-5 grid md:grid-cols-5 gap-4">
//               <div className="md:col-span-3">
//                 <img
//                   src={selected.imageUrl || FALLBACK_IMG}
//                   alt={selected.title}
//                   className="w-full h-64 md:h-80 object-cover rounded-xl"
//                 />
//               </div>
//               <div className="md:col-span-2 space-y-3">
//                 <div className="text-2xl font-bold text-green-600">
//                   ₹{Number(selected.rent).toLocaleString("en-IN")}
//                   <span className="text-sm text-gray-600 font-medium"> /month</span>
//                 </div>
//                 <div className="text-gray-700">{selected.description}</div>
//                 <div className="text-sm text-gray-500">{selected.address}</div>
//                 {selected.postedBy?.name && (
//                   <div className="text-sm text-gray-500">
//                     Posted by: <b>{selected.postedBy.name}</b>
//                     {selected.postedBy.email ? ` (${selected.postedBy.email})` : ""}
//                   </div>
//                 )}

//                 <div className="pt-2 flex gap-2">
//                   <button
//                     className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
//                     onClick={() => {
//                       // optional: scroll map to property or open maps
//                       setSelected(null);
//                     }}
//                   >
//                     Close
//                   </button>
//                   <a
//                     className="px-4 py-2 rounded-lg border hover:bg-gray-50 transition text-sm"
//                     href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
//                       selected.address || ""
//                     )}`}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     Open in Google Maps
//                   </a>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }





// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import L from "leaflet";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// function StudentDashboard() {
//   const [properties, setProperties] = useState([]);
//   const [filtered, setFiltered] = useState([]);

//   // Filters
//   const [searchQ, setSearchQ] = useState("");
//   const [minRent, setMinRent] = useState("");
//   const [maxRent, setMaxRent] = useState("");

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/approved");
//         setProperties(res.data);
//         setFiltered(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   // ✅ Apply filters
//   useEffect(() => {
//     let list = [...properties];

//     if (searchQ.trim()) {
//       list = list.filter(
//         (p) =>
//           p.title.toLowerCase().includes(searchQ.toLowerCase()) ||
//           p.address.toLowerCase().includes(searchQ.toLowerCase())
//       );
//     }

//     if (minRent) {
//       list = list.filter((p) => p.rent >= Number(minRent));
//     }

//     if (maxRent) {
//       list = list.filter((p) => p.rent <= Number(maxRent));
//     }

//     setFiltered(list);
//   }, [searchQ, minRent, maxRent, properties]);

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Available Rentals</h2>

//       {/* Filters */}
//       <div className="mb-4 flex flex-col md:flex-row gap-2">
//         <input
//           type="text"
//           placeholder="Search by title or address..."
//           value={searchQ}
//           onChange={(e) => setSearchQ(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/3"
//         />
//         <input
//           type="number"
//           placeholder="Min Rent"
//           value={minRent}
//           onChange={(e) => setMinRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//         <input
//           type="number"
//           placeholder="Max Rent"
//           value={maxRent}
//           onChange={(e) => setMaxRent(e.target.value)}
//           className="border p-2 rounded w-full md:w-1/6"
//         />
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         {filtered.map((p) => (
//           <Marker
//             key={p._id}
//             position={[p.location.coordinates[1], p.location.coordinates[0]]}
//           >
//             <Popup>
//               <strong>{p.title}</strong>
//               <br />
//               ₹{p.rent} - {p.address}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {filtered.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p>
//               <strong>₹{p.rent}</strong> /month
//             </p>
//             <p className="text-sm text-gray-600">{p.address}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default StudentDashboard;


// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import L from "leaflet";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// function StudentDashboard() {
//   const [properties, setProperties] = useState([]);

//   useEffect(() => {
//     const fetchProperties = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/properties/verified");
//         setProperties(res.data);
//       } catch (err) {
//         console.error("❌ Error fetching properties:", err);
//       }
//     };
//     fetchProperties();
//   }, []);

//   return (
//     <div className="p-4">
//       <h2 className="text-2xl font-bold mb-4">🏘️ Verified Rentals</h2>

//       {/* Map */}
//       <MapContainer center={[18.5204, 73.8567]} zoom={12} style={{ height: "400px", marginBottom: "1rem" }}>
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//         {properties.map((p) => (
//           <Marker key={p._id} position={[p.location.coordinates[1], p.location.coordinates[0]]}>
//             <Popup>
//               <strong>{p.title}</strong><br />
//               ₹{p.rent} - {p.address}
//             </Popup>
//           </Marker>
//         ))}
//       </MapContainer>

//       {/* Cards */}
//       <div className="grid gap-4 md:grid-cols-2">
//         {properties.map((p) => (
//           <div key={p._id} className="border p-4 rounded shadow">
//             <h3 className="text-xl font-semibold">{p.title}</h3>
//             <p>{p.description}</p>
//             <p><strong>₹{p.rent}</strong> /month</p>
//             <p className="text-sm text-gray-600">{p.address}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default StudentDashboard;


