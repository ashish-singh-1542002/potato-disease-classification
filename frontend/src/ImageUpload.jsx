import React, { useState, useEffect } from "react";
import axios from "axios";

import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  CardActionArea,
  CardMedia,
  Grid,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  Button,
  CircularProgress,
  Paper,
  TableContainer,
} from "@material-ui/core";

import { makeStyles, withStyles } from "@material-ui/core/styles";
import { DropzoneArea } from "material-ui-dropzone";
import Clear from "@material-ui/icons/Clear";
import { common } from "@material-ui/core/colors";

import image from "./bg.png";

/* ---------- Button ---------- */
const ColorButton = withStyles(() => ({
  root: {
    color: "#000",
    backgroundColor: common.white,
    "&:hover": {
      backgroundColor: "#ffffffb0",
    },
  },
}))(Button);

/* ---------- Styles ---------- */
const useStyles = makeStyles(() => ({
  appbar: {
    background: "#be6a77",
    color: "white",
  },
  mainContainer: {
    backgroundImage: `url(${image})`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
    backgroundSize: "cover",
    minHeight: "100vh",
    paddingTop: 40,
  },
  imageCard: {
    margin: "auto",
    maxWidth: 400,
    borderRadius: 15,
    maxHeight: "85vh",
    overflowY: "auto",
  },
  media: {
    height: 300,
    objectFit: "contain"
  },
  detail: {
    backgroundColor: "white",
    textAlign: "center",
  },
  loader: {
    marginTop: 20,
  },
}));

/* ---------- Component ---------- */
export const ImageUpload = () => {
  const classes = useStyles();

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /* ---------- API Call ---------- */
  const sendFile = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      setLoading(true);
      setError(null);

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/predict`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setData(res.data);
    } catch (err) {
      console.error(err);
      setError("Backend error ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Image Preview + Upload ---------- */
  useEffect(() => {
    if (!selectedFile) return;

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    sendFile(selectedFile);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const clearData = () => {
    setSelectedFile(null);
    setPreview(null);
    setData(null);
    setError(null);
  };

  return (
    <>
      {/* ---------- Header ---------- */}
      <AppBar position="static" className={classes.appbar}>
        <Toolbar>
          <Typography variant="h6">
            Potato Disease Classification
          </Typography>
        </Toolbar>
      </AppBar>

      {/* ---------- Body ---------- */}
      <Container className={classes.mainContainer}>
        <Grid container justifyContent="center">
          <Card className={classes.imageCard}>
            {!preview && (
              <CardContent>
                <DropzoneArea
                  acceptedFiles={["image/*"]}
                  dropzoneText="Upload potato leaf image"
                  filesLimit={1}
                  onChange={(files) => setSelectedFile(files[0])}
                />
              </CardContent>
            )}

            {preview && (
              <CardActionArea>
                <CardMedia
                  component="img"
                  className={classes.media}
                  image={preview}
                />
              </CardActionArea>
            )}

            {loading && (
              <CardContent className={classes.detail}>
                <CircularProgress className={classes.loader} />
                <Typography>Processing...</Typography>
              </CardContent>
            )}

            {error && (
              <CardContent className={classes.detail}>
                <Typography color="error">{error}</Typography>
              </CardContent>
            )}

            {data && (
              <CardContent className={classes.detail}>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Class</TableCell>
                        <TableCell align="right">Confidence</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>{data.predicted_class}</TableCell>
                        <TableCell align="right">
                          {data.confidence > 1
                            ? data.confidence.toFixed(2)
                            : (data.confidence * 100).toFixed(2)}
                          %
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>

                <ColorButton
                  style={{ marginTop: 15 }}
                  startIcon={<Clear />}
                  onClick={clearData}
                >
                  Clear
                </ColorButton>
              </CardContent>
            )}
          </Card>
        </Grid>
      </Container>
    </>
  );
};
