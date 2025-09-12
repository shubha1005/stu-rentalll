import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";   // ✅ Link added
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
              handleSelectSuggestion(suggestions[0]);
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
            <p><strong>₹{p.rent}</strong> /month</p>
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

            {/* ✅ Generate Contract button */}
            <Link
              to="/contract-generator"
              state={{ property: p }}
              className="inline-block mt-2 px-3 py-1 bg-green-600 text-white rounded"
            >
              Generate Contract
            </Link>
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






// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";   // ✅ added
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
//   const navigate = useNavigate();   // ✅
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

//   // ✅ new state for selected properties
//   const [selected, setSelected] = useState([]);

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

//   // ✅ toggle select function
//   const toggleSelect = (id) => {
//     setSelected((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   // ✅ go to budget planner
// const goToPlanner = () => {
//   // `filtered` = list of property objects after search/filter
//   const selectedProps = filtered.filter(p => selected.includes(p._id));
//   navigate("/budget-planner", { state: { selectedProperties: selectedProps } });
// };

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

//       {/* Location Search Box */}
//       <div className="mb-4 relative">
//         <form
//           onSubmit={(e) => {
//             e.preventDefault();
//             if (suggestions.length > 0) {
//               handleSelectSuggestion(suggestions[0]); // pick first suggestion
//             }
//           }}
//           className="flex gap-2"
//         >
//           <input
//             type="text"
//             placeholder="Search location/college/station..."
//             value={locSearch}
//             onChange={(e) => handleLocationSearch(e.target.value)}
//             className="border p-2 rounded w-full"
//           />
//           <button
//             type="submit"
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             Search
//           </button>
//         </form>

//         {suggestions.length > 0 && (
//           <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-y-auto rounded shadow z-10">
//             {suggestions.map((sug, idx) => (
//               <li
//                 key={idx}
//                 className="p-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => handleSelectSuggestion(sug)}
//               >
//                 {sug.display_name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Map */}
//       <MapContainer
//         center={[18.5204, 73.8567]}
//         zoom={12}
//         style={{ height: "400px", marginBottom: "1rem" }}
//       >
//         <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

//         {userLoc && <FlyToLocation coords={userLoc} />}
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

//             {/* ✅ selection checkbox */}
//             <div className="mt-2">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={selected.includes(p._id)}
//                   onChange={() => toggleSelect(p._id)}
//                 />{" "}
//                 Compare
//               </label>
//             </div>
          
//           </div>
//         ))}
//       </div>

//       {/* ✅ Compare button */}
//       {selected.length >= 2 && (
//         <div className="mt-4">
//           <button
//             onClick={goToPlanner}
//             className="px-6 py-2 bg-green-600 text-white rounded"
//           >
//             Compare in Budget Planner ({selected.length})
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default StudentDashboard;

