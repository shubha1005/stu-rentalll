// import React, { useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
// import "leaflet/dist/leaflet.css";

// // Fix default marker icon in leaflet
// import L from "leaflet";
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
//   iconUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
//   shadowUrl:
//     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
// });

// // Small helper to move map on search
// function FlyToLocation({ coords }) {
//   const map = useMap();
//   if (coords) {
//     map.flyTo(coords, 15); // zoom in closer
//   }
//   return null;
// }

// function HostPage() {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     address: "",
//     rent: "",
//   });

//   const [msg, setMsg] = useState("");
//   const [searchQ, setSearchQ] = useState("");
//   const [coords, setCoords] = useState([19.076, 72.8777]); // default Mumbai
//   const [marker, setMarker] = useState(null);

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   // 🔍 Search location using Nominatim
//   const handleSearch = async () => {
//     try {
//       const res = await fetch(
//         `https://nominatim.openstreetmap.org/search?format=json&q=${searchQ}`
//       );
//       const data = await res.json();
//       if (data.length > 0) {
//         const lat = parseFloat(data[0].lat);
//         const lon = parseFloat(data[0].lon);
//         setCoords([lat, lon]);
//         setMarker([lat, lon]); // place marker at searched place
//       } else {
//         alert("Location not found");
//       }
//     } catch (err) {
//       console.error("Search error:", err);
//     }
//   };

//   // 📌 Submit property
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem("token");

//       if (!marker) {
//         setMsg("❌ Please set a location on map");
//         return;
//       }

//       const payload = {
//         ...formData,
//         rent: Number(formData.rent),
//         latitude: marker[0],
//         longitude: marker[1],
//       };

//       const res = await axios.post(
//         "http://localhost:5000/api/properties/add",
//         payload,
//         {
//           headers: {
//             Authorization: token,
//             "Content-Type": "application/json",
//           },
//         }
//       );

//       setMsg("✅ Property added successfully!");
//       setFormData({
//         title: "",
//         description: "",
//         address: "",
//         rent: "",
//       });
//       setSearchQ("");
//       setMarker(null);
//     } catch (err) {
//       console.error("❌ Error:", err?.response?.data || err.message);
//       setMsg(err?.response?.data?.msg || "❌ Error submitting property.");
//     }
//   };

//   return (
//     <div className="max-w-3xl mx-auto mt-6 p-4 border rounded shadow">
//       <h2 className="text-2xl font-bold mb-4">🏠 Add Rental Property</h2>

//       <form onSubmit={handleSubmit} className="space-y-3">
//         <input
//           className="w-full p-2 border rounded"
//           type="text"
//           name="title"
//           placeholder="Title"
//           value={formData.title}
//           onChange={handleChange}
//           required
//         />
//         <textarea
//           className="w-full p-2 border rounded"
//           name="description"
//           placeholder="Description"
//           value={formData.description}
//           onChange={handleChange}
//         />
//         <input
//           className="w-full p-2 border rounded"
//           type="text"
//           name="address"
//           placeholder="Address"
//           value={formData.address}
//           onChange={handleChange}
//           required
//         />
//         <input
//           className="w-full p-2 border rounded"
//           type="number"
//           name="rent"
//           placeholder="Rent (INR)"
//           value={formData.rent}
//           onChange={handleChange}
//           required
//         />

//         {/* Search box */}
//         <div className="flex gap-2">
//           <input
//             className="flex-1 p-2 border rounded"
//             type="text"
//             placeholder="Search location (e.g. Dadar Station)"
//             value={searchQ}
//             onChange={(e) => setSearchQ(e.target.value)}
//           />
//           <button
//             type="button"
//             className="bg-green-600 text-white px-4 py-2 rounded"
//             onClick={handleSearch}
//           >
//             Search
//           </button>
//         </div>

//         {/* Map Section */}
//         <div className="h-80 mt-4">
//           <MapContainer
//             center={coords}
//             zoom={13}
//             style={{ height: "100%", width: "100%" }}
//           >
//             <TileLayer
//               url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//               attribution="&copy; OpenStreetMap contributors"
//             />
//             <FlyToLocation coords={coords} />
//             {marker && (
//               <Marker
//                 position={marker}
//                 draggable={true}
//                 eventHandlers={{
//                   dragend: (e) => {
//                     const latlng = e.target.getLatLng();
//                     setMarker([latlng.lat, latlng.lng]);
//                   },
//                 }}
//               />
//             )}
//           </MapContainer>
//         </div>

//         <button
//           className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-4"
//           type="submit"
//         >
//           Submit Listing
//         </button>
//       </form>

//       {msg && <p className="mt-4 text-center font-medium">{msg}</p>}
//     </div>
//   );
// }

// export default HostPage;

import React, { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";

// leaflet marker fix
import L from "leaflet";
import "leaflet/dist/leaflet.css";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});
// 🪄 custom bouncing divIcon
const bounceIcon = L.divIcon({
  className: "custom-bounce-icon",
  html: `<div class="w-6 h-6 bg-blue-600 rounded-full shadow-lg animate-bounce"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 24],
});

// helper
function FlyToLocation({ coords }) {
  const map = useMap();
  if (coords) map.flyTo(coords, 15);
  return null;
}

function HostPage() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    address: "",
    rent: "",
  });

  const [msg, setMsg] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [coords, setCoords] = useState([19.076, 72.8777]); // default mumbai
  const [marker, setMarker] = useState(null);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSearch = async () => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${searchQ}`
      );
      const data = await res.json();
      if (data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setCoords([lat, lon]);
        setMarker([lat, lon]);
      } else {
        alert("Location not found");
      }
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!marker) {
        setMsg("❌ Please set a location on map");
        return;
      }
      const payload = {
        ...formData,
        rent: Number(formData.rent),
        latitude: marker[0],
        longitude: marker[1],
      };
      await axios.post("http://localhost:5000/api/properties/add", payload, {
        headers: { Authorization: token, "Content-Type": "application/json" },
      });
      setMsg("✅ Property added successfully!");
      setFormData({ title: "", description: "", address: "", rent: "" });
      setSearchQ("");
      setMarker(null);
    } catch (err) {
      console.error("❌ Error:", err?.response?.data || err.message);
      setMsg(err?.response?.data?.msg || "❌ Error submitting property.");
    }
  };

  return (
    <motion.div
      className="max-w-3xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
        🏠 Add Rental Property
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
          type="text"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <textarea
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
        />
        <input
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
          type="text"
          name="address"
          placeholder="Address"
          value={formData.address}
          onChange={handleChange}
          required
        />
        <input
          className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
          type="number"
          name="rent"
          placeholder="Rent (INR)"
          value={formData.rent}
          onChange={handleChange}
          required
        />

        {/* search row */}
        <div className="flex gap-2">
          <input
            className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition"
            type="text"
            placeholder="Search location (e.g. Dadar Station)"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
          <motion.button
            type="button"
            className="bg-green-600 text-white px-5 py-2 rounded-xl shadow hover:bg-green-700 focus:ring-2 focus:ring-green-400 transition"
            whileTap={{ scale: 0.95 }}
            onClick={handleSearch}
          >
            Search
          </motion.button>
        </div>

        {/* map */}
        <div className="h-80 mt-4 rounded-xl overflow-hidden shadow-lg">
          <MapContainer center={coords} zoom={13} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FlyToLocation coords={coords} />
            {marker && (
  <Marker
    position={marker}
    draggable={true}
    icon={bounceIcon}   // use our custom bouncing icon
    eventHandlers={{
      dragend: (e) => {
        const latlng = e.target.getLatLng();
        setMarker([latlng.lat, latlng.lng]);
      },
    }}
  />
)}
          </MapContainer>
        </div>

        <motion.button
          type="submit"
          className="w-full bg-blue-600 text-white px-5 py-3 rounded-xl shadow hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition text-lg font-semibold"
          whileTap={{ scale: 0.97 }}
        >
          Submit Listing
        </motion.button>
      </form>

      {msg && (
        <motion.p
          className={`mt-5 text-center font-medium ${
            msg.includes("✅") ? "text-green-600" : "text-red-600"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {msg}
        </motion.p>
      )}
    </motion.div>
  );
}

export default HostPage;



// import React, { useState } from "react";
// import axios from "axios";
// import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet-defaulticon-compatibility";
// import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

// function LocationMarker({ setFormData }) {
//   useMapEvents({
//     click(e) {
//       const { lat, lng } = e.latlng;
//       setFormData(prev => ({
//         ...prev,
//         latitude: lat.toFixed(6),
//         longitude: lng.toFixed(6)
//       }));
//     }
//   });
//   return null;
// }

// function HostPage() {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     address: "",
//     rent: "",
//     latitude: "",
//     longitude: ""
//   });

//   const [msg, setMsg] = useState("");

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const token = localStorage.getItem("token");

//       const { latitude, longitude, ...rest } = formData;
//       const parsedLat = parseFloat(latitude);
//       const parsedLng = parseFloat(longitude);

//       if (isNaN(parsedLat) || isNaN(parsedLng)) {
//         setMsg("❌ Please select a location on the map.");
//         return;
//       }

//       const res = await axios.post("http://localhost:5000/api/properties/add", {
//         ...rest,
//         rent: Number(formData.rent),
//         latitude: parsedLat,
//         longitude: parsedLng
//       }, {
//         headers: {
//           Authorization: token,
//           "Content-Type": "application/json"
//         }
//       });

//       setMsg("✅ Property added successfully!");
//       setFormData({
//         title: "",
//         description: "",
//         address: "",
//         rent: "",
//         latitude: "",
//         longitude: ""
//       });
//     } catch (err) {
//       console.error("❌ Error:", err.response?.data || err.message);
//       setMsg(err.response?.data?.msg || "❌ Error submitting property.");
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto mt-10 p-4 border rounded shadow">
//       <h2 className="text-2xl font-bold mb-4">🏠 Add Rental Property</h2>

//       <form onSubmit={handleSubmit} className="space-y-3">
//         <input className="w-full p-2 border rounded" type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
//         <textarea className="w-full p-2 border rounded" name="description" placeholder="Description" value={formData.description} onChange={handleChange} />
//         <input className="w-full p-2 border rounded" type="text" name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
//         <input className="w-full p-2 border rounded" type="number" name="rent" placeholder="Rent (INR)" value={formData.rent} onChange={handleChange} required />

//         <div className="h-64">
//           <MapContainer center={[18.5204, 73.8567]} zoom={13} className="h-full rounded z-0">
//             <TileLayer
//               url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//               attribution="&copy; OpenStreetMap contributors"
//             />
//             <LocationMarker setFormData={setFormData} />
//             {formData.latitude && formData.longitude && (
//               <Marker position={[formData.latitude, formData.longitude]} />
//             )}
//           </MapContainer>
//         </div>

//         <div className="flex gap-4">
//           <input className="w-full p-2 border rounded" type="text" name="latitude" placeholder="Latitude" value={formData.latitude} onChange={handleChange} readOnly />
//           <input className="w-full p-2 border rounded" type="text" name="longitude" placeholder="Longitude" value={formData.longitude} onChange={handleChange} readOnly />
//         </div>

//         <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" type="submit">
//           Submit Listing
//         </button>
//       </form>

//       {msg && <p className="mt-4 text-center font-medium">{msg}</p>}
//     </div>
//   );
// }

// export default HostPage;
