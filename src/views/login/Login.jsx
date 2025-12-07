import React from "react";
import { redirectToAuthCodeFlow } from "../../spotify/utils";
import { Button } from "@mui/material";

export default function Login() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <Button
        variant="contained"
        onClick={() => redirectToAuthCodeFlow()}
        color="success"
      >
        Log in with Spotify
      </Button>
    </div>
  );
}
