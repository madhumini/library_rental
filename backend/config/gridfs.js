
import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

let gridFSBucket;

export const initializeGridFS = () => {

    const db = mongoose.connection.db;

    if (!db) {
        throw new Error("MongoDB is not connected");
    }

    gridFSBucket = new GridFSBucket(db, {
        bucketName: "bookImages"
    });

    console.log("GridFS initialized");
};

export const getGridFSBucket = () => {

    if (!gridFSBucket) {
        throw new Error("GridFS is not initialized");
    }

    return gridFSBucket;
};
