import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
function CreateImage() {
  const [image, setImage] = useState("");
  const navigate = useNavigate();
  const handleCreate = (e) => {
    e.preventDefault();
    const formdata = new FormData();
    formdata.append("image", image);
    const token = localStorage.getItem("token");
    axios
      .post("http://localhost:4000/api/Image", formdata, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      .then((res) => console.log(res))
      .catch((error) => console.log(error));
    navigate("/image");
  };
  return (
    <div>
      <form onSubmit={handleCreate}>
        <input
          className="files"
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
        />
        <button className="btn bg-danger">create</button>
      </form>
    </div>
  );
}

export default CreateImage;
