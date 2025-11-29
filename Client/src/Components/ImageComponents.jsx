import axios from "axios";
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

function ImageController() {
  const [data, setData] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:4000/api/Image", data);

        setData(res.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:4000/api/Image/${id}`);
      setData(data.filter((user) => user._id !== id));
    } catch (error) {
      console.error(error);
    }
  };
  const handleEdit = (user) => {
    navigate(`/updateImage/${user}`);
  };

  return (
    <div className="container">
      <Link to={"/createImage"}>
        <button>AddImage</button>
      </Link>
      <div className="row">
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">id</th>
                <th scope="col">Email</th>
                <th scope="col">Image</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((user, index) => {
                return (
                  <tr key={user.id}>
                    <th scope="col">{index + 1}</th>
                    <td>{user.email}</td>
                    <td>
                      <img src={user.image} className="w-25" />
                    </td>
                    <td>
                      <button
                        className="btn btn-info"
                        onClick={() => handleEdit(user._id)}
                      >
                        Edit
                      </button>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(user._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ImageController;
