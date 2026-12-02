import express from "express";
import multer from 'multer'
import fs from 'fs'
import path from "path";
const __dirname = import.meta.dirname
const app = express();
app.set('view engine', 'ejs')
app.use(express.json())
app.use(express.static('public'))

const storage = multer.diskStorage({
    destination: (res, file, cb) => {
        const dir = 'uploads'
        if (!fs.existsSync(dir)) fs.mkdirSync(dir); //create fole if it doesnt exist

        cb(null, dir)
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname))
    }

})

// filter files 
const fileFilter = (req, file, cb) => {
    if (file.mimetype === "image/png" || file.mimetype === "image/jpeg")
        cb(null, true)
    else {
        req.error = new Error("Invalid file type, please upload a png  or jpeg")
        cb(null, false);
    }
}
const upload = multer({ storage, fileFilter })

const PORT = process.env.PORT || 5000;
const DATABASE = process.env.DATABASE;

app.get("/", (req, res) => {
    res.render("index")
})

app.post("/api/upload/single", upload.single('file'), (req, res) => {
    console.log(req.file)
    const err = req?.error;
    if (err) {
        return res.status(422).json({ message: err.message })
    }
    res.status(200).json({ message: "File uploaded successfully" })
})

const multiUpload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf")
            cb(null, true)
        else {
            req.error = new Error("Invalid file type, please upload a valid pdf")
            cb(null, false);
        }
    }
})
app.post("/api/upload/multi", multiUpload.array('files'), (req, res) => {
    console.log(req.files)
    const err = req?.error;
    if (err) {
        return res.status(422).json({ message: err.message })
    }
    res.status(200).json({ message: "File(s) uploaded successfully" })
})

// use fields option to send muitliple fileds of files in one requests the filrs is an array of objecs and you can specify the maxCount for each field 
// app.post("/api/multi-fields", )/

const pdfUpload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            const dir = 'uploads'
            if (!fs.existsSync(dir)) fs.mkdirSync(dir)

            return cb(null, dir)
        },
        filename: (req, file, cb) => {
            console.log(file)
            return cb(null, Date.now() + path.extname(file.originalname))
        }
    }),
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            req.error = new Error("File not uploaded")
            return cb(null, false)
        }

        else return cb(null, true)
    }
})
app.post("/api/upload/multiple/pdf", pdfUpload.array('pdfs'), (req, res) => {
    if (req?.error) return res.status(422).json({ message: "Some files have no been uploaded", warning: true })
    else return res.json({ message: "Files uploaded successfully" })
})

app.listen(PORT, (err) => {
    if (err) console.log(err.message);
    else
        console.log(
            "App listen on PORT: " + PORT + "(http://localhost:" + PORT + ")"
        );
});
