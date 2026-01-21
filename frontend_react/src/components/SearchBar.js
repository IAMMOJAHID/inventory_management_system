import { useState } from "react";

export default function SearchBar({ onSearch, placeholder = "Search items..." }) {
  const [searchTerm, setSearchTerm] = useState("");

  function handleChange(e) {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  }

  function handleClear() {
    setSearchTerm("");
    onSearch("");
  }

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={handleChange}
        className="search-input"
      />
      {searchTerm && (
        <button onClick={handleClear} className="search-clear" title="Clear search">
          ✕
        </button>
      )}
    </div>
  );
}
