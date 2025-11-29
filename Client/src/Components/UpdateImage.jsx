import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
function UpdateImage() {
  const { id } = useParams();
  const [image, setImage] = useState("");
  const navigate = useNavigate();

  const handleUpdate = (e) => {
    e.preventDefault();
    const formdata = new FormData();
    formdata.append("image", image);

    axios
      .put(`http://localhost:4000/api/Image/${id}`, formdata)

      .then((res) => console.log(res))
      .catch((error) => console.log(error));
    navigate("/image");
  };
  return (
    <div>
      <form onSubmit={handleUpdate}>
        <input
          className="files"
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
        />
        <button className="btn bg-danger">Update</button>
      </form>
    </div>
  );
}

export default UpdateImage;
