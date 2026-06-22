import React, { useContext, useEffect, useState } from "react";
import "../SCSS/Location.scss";
import axios from "axios";
import { CityLabel, LatandLng } from "../utils/ContextLocation";

const Location = ({ onClose }) => {
  const [cityValue, setCityvalue] = useState("");
  const [cityList, setCitylist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setCordinates } = useContext(LatandLng);
  const { setCityName } = useContext(CityLabel);

  const useDebounce = (value, delay) => {
    const [debounce, setDebounce] = useState(value);

    useEffect(() => {
      const handle = setTimeout(() => {
        setDebounce(value);
      }, delay);

      return () => {
        clearTimeout(handle);
      };
    }, [value, delay]);

    return debounce;
  };

  const debounceCityValue = useDebounce(cityValue, 300);
  const fetchList = async (c) => {
    if (!c) {
      setCitylist([]);
      return;
    }
    if (!import.meta.env.VITE_LOCATION_ID) {
      setError("Missing LocationIQ API key.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(
        "https://us1.locationiq.com/v1/autocomplete.php",
        {
          params: {
            key: import.meta.env.VITE_LOCATION_ID,
            q: c,
            limit: 5,
            format: "json",
          },
          headers: {
            Accept: "application/json",
          },
        }
      );
      setCitylist(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setError("Failed to fetch data. Please try again.");
      console.log("LocationIQ autocomplete error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(debounceCityValue);
  }, [debounceCityValue]);

  const fetchLatandLong = async (location) => {
    if (!location || !location.lat || !location.lon) return;

    try {
      setCordinates({
        lat: location.lat,
        lng: location.lon,
      });
      setCityName(location.display_name || location?.address?.city || location?.address?.town || location?.address?.village || "Selected Location");
      onClose();
    } catch (error) {
      console.error("Error setting location details:", error);
      setError("Failed to select location. Please try another place.");
    }
  };

  const getGeoLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCordinates({ lat: latitude, lng: longitude });

          try {
            const response = await axios.get(
              `https://us1.locationiq.com/v1/reverse.php?key=${import.meta.env.VITE_LOCATION_ID}&lat=${latitude}&lon=${longitude}&format=json`
            );
            const address = response.data.address || {};
            const city =
              address.city || address.town || address.village || "Unknown City";

            setCityName(city);
          } catch (error) {
            console.log("Error fetching city details:", error);
            setError("Failed to fetch city details.");
          }
        },
        (error) => {
          console.log("Error fetching location:", error);
          setError("Unable to fetch current location.");
        }
      );
    } else {
      setError("Geolocation is not supported by this browser.");
    }
  };

  return (
    <div className="location-container">
      <button className="close-btn" onClick={onClose}>
        <i className="fa-regular fa-circle-xmark"></i>
      </button>
      <div className="white-layout">
        <input
          type="text"
          placeholder="Search for area, street name..."
          onChange={(e) => setCityvalue(e.target.value)}
          value={cityValue}
          style={{
            padding: "8px",
            width: "400px",

            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",

            marginTop: "40px",
          }}
        />
        {loading && <p>Loading...</p>}
        {error && <p className="error-message">{error}</p>}
        <div className="location-list">
          {cityList.length === 0 && (
            <button type="button" onClick={getGeoLocation}>
              <span style={{ display: "flex", gap: "8px", cursor: "pointer" }}>
                <i class="fas fa-location"></i>
                <h4>Get current location</h4>
              </span>
              <p>using GPS</p>
            </button>
          )}
          <ul>
            {cityList.map((e, idx) => (
              <li
                key={e.place_id || e.osm_id || idx}
                onClick={() => fetchLatandLong(e)}
                className="city-list"
                style={{
                  borderBottom: "2px dotted #C7C8CC",
                }}
              >
                <span style={{ display: "flex", gap: "5px" }}>
                  <i className="fa-solid fa-location-dot"></i>
                  <h4>{e.display_name}</h4>
                </span>
                <p>{e.type ? `${e.type} • ${e.address?.country || ""}` : e.display_name}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Location;
