import React, { useEffect, useRef, useState } from "react";
// import { header } from "../Assets/images/index";
import useWindowDimensions from "../components/dimensions";
import { auth } from "../firebase.config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, onValue } from "firebase/database";
import CustomMosaic from "../components/Mosaic";
import "../Assets/css2/style.css";
import { useLocation } from "react-router-dom";
import { MBG } from "../Assets/images";

export default function MosaicGallery() {
  const [images, setImages] = useState([]);
  const [newImage, setNewImage] = useState({});
  const [imageFrames, setImageFrames] = useState([]);
  const [isNewImageRefreshed, refreshNewImage] = useState(false);
  // const [headerHeight, setHeaderHeight] = useState(null);
  const randomRef = useRef(JSON.parse(localStorage.getItem("random") || "[]"));

  const [refresh, setRefresh] = useState(null);

  const newImageDimensionsRef = useRef({});
  // const headerRef = useRef(null);
  const randomImageDimensionsRef = useRef({});
  const totalBlocksRef = useRef(10);

  const AllImages = useRef([]);
  const mosaicRef = useRef(null);
  const newImageRef = useRef({});
  const imagesRef = useRef([]);
  const newImagesRef = useRef([]);
  const newImageIntervalRef = useRef(null);
  const imageFramesRef = useRef(null);

  const { width, height } = useWindowDimensions();

  const { pathname } = useLocation();

  const randomImageIntervalRef = useRef(null);

  function showAllImages(images) {
    let arr = [];
    for (let i = 0; i < images.length; i++) {
      arr[randomRef.current[i]] = images[i];
    }
    handleSetNewImage();
    setImageFrames(arr);
    imageFramesRef.current = arr;
  }

  const handleRefresh = () => {
    if (refresh) {
      let count = 0;
      let images = [];
      let allImages = { data: {} };

      for (let key in refresh) {
        images[count++] = refresh[key].image;
      }

      count = 0;
      for (let ind = 0; ind < randomRef.current.length; ind++) {
        allImages.data[`${ind}`] = { image: images[count] };
        if (++count === images.length) count = 0;
      }
      console.log(Object.keys(allImages.data).length, allImages);
      handleSetImages(allImages);
    }
  };

  useEffect(handleRefresh, [refresh, width, height]);

  useEffect(() => {
    if (images.length) {
      showAllImages(images);
    }
  }, [images]); // eslint-disable-line

  function viewRandomImage() {
    let intervalCount = 0;
    let randomImageIndex = null;
    randomImageIntervalRef.current = setInterval(() => {
      if (++intervalCount === 120) {
        randomImageIndex = Math.floor(Math.random() * imagesRef.current.length);
        const ele =
          mosaicRef.current.firstChild.childNodes[
            randomRef.current[randomImageIndex]
          ];

        randomImageDimensionsRef.current = {
          height: ele?.style?.height,
          width: ele?.style?.width,
          left: ele?.style?.left,
          top: ele?.style?.top,
        };

        handleSetNewImage({
          image: imagesRef.current[randomImageIndex],
          ...randomImageDimensionsRef.current,
        });
        setImageFrames((prev) =>
          prev.map((image, index) =>
            index === randomRef.current[randomImageIndex] ? undefined : image
          )
        );
      }

      if (intervalCount === 121)
        handleSetNewImage({
          ...newImageRef.current,
          width: 0,
        });

      if (intervalCount === 130)
        handleSetNewImage({
          image: imagesRef.current[randomImageIndex],
          ...randomImageDimensionsRef.current,
        });

      if (intervalCount === 132) {
        handleSetNewImage();
        setImageFrames(imageFramesRef.current);
        intervalCount = 0;
      }
    }, 1000);
  }

  function handleSetNewImage(value = {}) {
    newImageRef.current = {
      image: newImagesRef.current[0],
      ...newImageDimensionsRef.current,
    };
    setNewImage(newImageRef.current);
  }

  useEffect(() => {
    // if (mosaicRef.current && headerHeight) {
    if (mosaicRef.current) {
      let orgStyle =
        mosaicRef.current.firstChild.childNodes[
          randomRef.current[images.length]
        ]?.style;

      newImageDimensionsRef.current = {
        height: orgStyle?.height,
        width: orgStyle?.width,
        left: orgStyle?.left,
        top: orgStyle?.top,
      };
      if (newImagesRef.current.length) {
        if (randomImageIntervalRef.current) {
          clearInterval(randomImageIntervalRef.current);
          randomImageIntervalRef.current = null;
          // handleSetNewImage();
        }
        handleSetNewImage({
          image: newImagesRef.current[0],
        });
        let intervalCount = 0;
        newImageIntervalRef.current = setInterval(() => {
          if (++intervalCount === 6)
            handleSetNewImage({
              image: newImagesRef.current[0],
              ...newImageDimensionsRef.current,
            });

          if (intervalCount === 7) {
            setImages((prev) => [...prev, newImagesRef.current[0]]);
            imagesRef.current = [...imagesRef.current, newImagesRef.current[0]];
            AllImages.current = [...AllImages.current, newImagesRef.current[0]];
            handleSetNewImage();
            newImagesRef.current.shift();
            clearInterval(newImageIntervalRef.current);
            newImageIntervalRef.current = null;
            if (!newImagesRef.current.length) viewRandomImage();
            else {
              refreshNewImage((prev) => !prev);
            }
          }
        }, 2500);
      }
    }
  }, [isNewImageRefreshed]); // eslint-disable-line

  function handleSetImages({ data }) {
    let allImages = [];
    let prevImages = [];
    let newImages = newImagesRef.current;
    for (let key in data) {
      allImages.push(data[key].image);
    }
    console.log(allImages);
    if (newImagesRef.current && newImagesRef.current.length)
      AllImages.current = [...AllImages.current, ...newImagesRef.current];
    if (!AllImages.current.length && !images.length && allImages.length > 1) {
      showAllImages(allImages);
      setImages(allImages);
      imagesRef.current = allImages;
      AllImages.current = allImages;
    } else {
      for (let i = 0; i < allImages.length; i++) {
        let j = 0;
        for (j; j < AllImages.current.length; j++) {
          if (allImages[i] === AllImages.current[j]) {
            prevImages.push(AllImages.current[j]);
            break;
          }
        }
        if (j === AllImages.current.length) {
          newImages.push(allImages[i]);
        }
      }
      newImagesRef.current = newImages;
      AllImages.current = prevImages;
      if (!newImageIntervalRef.current) refreshNewImage((prev) => !prev);
    }
  }

  async function fetchData() {
    try {
      const res = await signInWithEmailAndPassword(
        auth,
        "anubhav@webcontxt.com",
        "nmjn@12"
      );
      if (res) {
        const db = getDatabase();
        const gate1Data = ref(db, "gate1/");
        onValue(gate1Data, (snapshot) => {
          const res = snapshot.val();
          // console.log("gate1--->", res);
          if (res) setRefresh(res.data);
        });

        // const gate2Data = ref(db, "gate2/");
        // onValue(gate2Data, (snapshot) => {
        //   const res = snapshot.val();
        //   console.log("gate2--->", res);
        //   if (res) handleSetImages(res);
        // });
      }
    } catch (err) {
      throw err;
    }
  }

  useEffect(() => {
    if (!pathname.includes("static")) {
      fetchData();
      viewRandomImage();
    }
  }, []); // eslint-disable-line

  // useEffect(() => {
  //   setHeaderHeight(headerRef.current?.clientHeight);
  // }, [width, height, headerRef.current]); // eslint-disable-line

  return (
    <>
      <div
        ref={mosaicRef}
        className="parent-mosaic"
        // style={{ top: headerHeight }}
      >
        {/* {headerHeight ? ( */}
        <CustomMosaic
          width={width}
          // height={height - headerHeight}
          height={height}
          images={pathname.includes("static") ? null : imageFrames}
          randomRef={randomRef}
          newImage={newImage}
          totalBlocksRef={totalBlocksRef}
        />
        {/* ) : null} */}
      </div>
      <div className="mainDiv">
        <div className="diamond-bg" style={{ width: "100%", height: "100%" }}>
          <img
            src={MBG}
            alt=""
            // onLoad={handleMainBg}
            // height={height - headerHeight}
            height={height}
            width={width}
          />
        </div>

        {/* <div
          className="topPanel"
          style={headerHeight ? { height: headerHeight } : {}}
        >
          <img
            width="100%"
            // onLoad={handleHeader}
            ref={headerRef}
            alt="header"
            src={header}
          />
        </div> */}

        {/*<div className="leftPanel" style={{ width: (width * 27.5) / 100 }} />
        <div className="rightPanel" style={{ width: (width * 27.5) / 100 }} />
        <div className="bottomPanel" style={{ width: BGwidth }} /> */}
      </div>
    </>
  );
}
