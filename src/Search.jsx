import { IoSearchSharp } from 'react-icons/io5'

function Search({ value, onChange, placeholder = 'Search by project or client' }) {
  return (
    <div className="search-box">
      <input
        className="text-input search-input"
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <span className="search-icon">
        <IoSearchSharp size={24} />
      </span>
    </div>
  )
}

export default Search
