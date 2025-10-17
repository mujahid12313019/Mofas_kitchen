const express=require('express')
const { CLIENT_RENEG_LIMIT } = require('tls')
const dotenv=require('dotenv')
require('dotenv').config()
const mongoose=require('mongoose')
const axios=require('axios')
//const  { GoogleGenerativeAI }=require("@google/generative-ai");
const  { GoogleGenAI } =require ('@google/genai')
const ai=new GoogleGenAI({apikey:"process.env.EMINI_API_KEY"})
//const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
//const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const recipeschema=mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    ingredients:{
        type:Array,
        required:true
    },
    instructions:{
        type:String,
        required:true
    },
    taste:{
        type:String,
        required:true
    },
    preptime:{
        type:String,
        required:true
    }
})  
const ingredients=mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    quantity:{
        type:Number,
        required:true
    },
    unit:{
        type:String,
        required:true
    },
    updatedat:{
        type:Date,
        default:Date.now()
    }
})
const ingredientsmodel=mongoose.model('ingredient',ingredients)
const recipemodel=mongoose.model('recipe',recipeschema)
const connectdb=async ()=>{
    try{
        await mongoose.connect(process.env.dburl)
        console.log("MongoDB is connected");
    } catch(error){
        console.log("Error connecting mongodb")
        console.log(error)
    }
}  
const app=express()
app.use(express.json())
app.post('/add',async (req,res)=>{
    try{
       const data=Array.isArray(req.body)? await recipemodel.insertMany(req.body):await recipemodel(req.body).save()
        
    
    if (data)
    res.status(200).send("Alhamdulillah");
    } catch(error){
        console.log(error)
        res.status(404).send("Astagfirullah");
    }
    
})
app.post('/addingredient',async (req,res)=>{
    const data=Array.isArray(req.body)?await ingredientsmodel.insertMany(req.body): await new ingredientsmodel(req.body).save()
    try{
      if(data)
      res.status(200).send("Alhamdulillah")
     
    } 
    catch(error){
       console.log("Error adding ingredient")
       console.log(error) 
       res.status(404).send("Astagfirullah")
    }
})
app.put("/update",async(req,res)=>{
    //const name=req.params.name
    const {quantity,name}=req.body
    const result=await ingredientsmodel.findOneAndUpdate({name:name},{quantity:quantity,updatedat:Date.now()})
    if(result) {
        res.status(200).send("Alhamdulillah")

    }
    else {
        res.status(404).send("Astagfirullah")
    }
})
app.get('/getai',async (req,res)=>{
    const {userprompt}=req.body
    const recipe=await recipemodel.find()
    const ingredient=await ingredientsmodel.find()
    const systemprompt=`
    Available ingredients:${ingredient.map(i=>i.name).join(',')},
    Recipe in database:${recipe.map(r=>r.name).join(',')},
    user  wants:${userprompt},
    suggests a recipe from database
    `
    const respose=await ai.models.generateContent(
        {
            model: 'gemini-2.5-flash',
            contents: systemprompt,
        }
    )
    console.log(respose.text)
    res.status(200).send(respose.text)
})
app.get("/",(req,res)=>{
    res.send("Alhamdulillah")
})
app.listen(3000,async ()=>{
    console.log("Server is running at http://localhost:3000")
    await connectdb()
})
