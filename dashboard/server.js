const express = require("express");
const router = express.Router();
const cors = require("cors");
const bcrypt = require('bcryptjs');
const authenticate = require('./middleware/authenticate');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

require('./conn');

const User = require('./schema/schema');
const otp = require('./schema/otp');

// server used to send send emails
const app = express();
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true 

}));
app.use(cookieParser())
app.use(express.json());
app.use("/", router);
app.listen(5000, () => console.log("Server Running"));

router.post('/emailsend', async (req, res) => {
    let data = await User.findOne({email:req.body.email});
    //console.log(data);
    const responseType = {};
    if(data){
        let otpCode = Math.floor((Math.random()*10000)+1);
        let otpData = new otp({
            email: req.body.email,
            code: otpCode,
            expiresIn: new Date().getTime() + 300*1000
        })
        let otpResponse = await otpData.save();
        responseType.statusText = "Success";
        //let email = req.body.email
        //mailer(email, otpCode)
        responseType.message = "Otp sent successfully. Check mail"
    }
    else{
        responseType.statusText = "Error";
        responseType.message = "Email doesn't exist"
    }
    res.status(200).json(responseType);
});

//Route to change password
router.post('/changepwd' , async(req, res) => {
    let data = await otp.find({email:req.body.email, code:req.body.otpCode});
    console.log(data);
    const response = {}
    if(data){
        let currentTime = new Date().getTime();
        let diff = data.expiresIn - currentTime;
        if (diff < 0){
            response.message = "OTP Expired";
            response.statusText = "Error";
        }
        else{
            console.log(req.body.email)
            let user = await User.findOne({email:req.body.email})
            user.password = req.body.newpswd;
            user.save();
            response.message = "Password Updated Successfully";
            response.statusText = "OK";
        }
    }
    else{
        response.message = "Invalid OTP";
        response.statusText = "Error";
        }
    res.status(200).json(response);
});

const mailer = (email, otp) => {
    var nodemailer = require('nodemailer');
    var transporter = nodemailer.createTransport({
        service: "gmail",
        port: 587,
        secure: false,
        auth: {
            user:'',
            pass:''
        }
    });

    var mailOptions ={
        from: '',
        to: email,
        subject: 'Nodemailer generated mail',
        text: "Your OTP Code is: " + otp
    };
    transporter.sendMail(mailOptions, function(error, info){
        if (error){
            console.log(error);
        }
        else{
            console.log("Email sent: "+ info.response);
        }
    });
}



router.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if the user already exists
        const userExist = await User.findOne({ email: email });
        if (userExist) {
            return res.status(422).json({ error: "User already exists" });
        }

        // Create a new user
        const user = new User({ username, email, password });

        // Save the new user
        await user.save();

        // Generate token
        const token = await user.generateAuthToken();

        const options = {
            expires: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
            path: "/",
            secure: true,
            sameSite: "none",
        };

        res.cookie("jwtoken", token, options);
        res.json({ message: "User registered successfully" });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to register user" });
    }
});

//loggedIn

router.get('/loggedin',authenticate, (req,res) => {
    console.log("Hello "+ req.username);
    res.json({data: {"username":req.username,"subscribe":req.subscribe,"email":req.email}});
});


// logged out

router.post('/loggedout', (req,res) => {

    res.clearCookie("jwtoken")
    res.json({message: "logged out sucessfuly"});
});


router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(email);
        console.log(password);

        if (!email || !password) {
            return res.status(400).json({ error: 'Fill Details' });
        }

        const userLogin = await User.findOne({ email: email });
        
        if (!userLogin) {
            return res.status(400).json({ error: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, userLogin.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid Credentials' });
        }

        const token = await userLogin.generateAuthToken();
        console.log("My JWT Token is:", token);
        const options = {
            expires: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
            path: "/",
            secure: true,
            sameSite: "none",
        };
        res.cookie("jwtoken", token, options);
        res.json({ message: "Login Successful" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Server error' });
    }
});

