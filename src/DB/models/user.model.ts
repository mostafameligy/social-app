import mongoose from "mongoose";
import { GenderEnums, Hash, IUser, ProviderEnums, RoleEnums } from "../../common";




const userSchame = new mongoose.Schema<IUser>({
    fristName:{type:String },
    lastName:{type:String},
    email:{type:String, unique :true},
    phone:{type:String},
    confrimEmail:{type:Boolean ,
        default:false
    },
    password:{type:String , required:function(this){
        return this.provider === ProviderEnums.System
    }},
    gender:{type:Number , default:GenderEnums.Male},
    role:{type:Number, default:RoleEnums.User},
    provider:{type:Number , default:ProviderEnums.System},
    profileImage:{type:String}
},{
    timestamps: true,
    toObject:{
        virtuals:true
    }
})


userSchame.virtual("userName").set(function(value){
    const [fristName , lastName] = value.split(" ");
    this.fristName = fristName || " ";
    this.lastName = lastName || " "
}).get(function(){
    return `${this.fristName} ${this.lastName}`
})
// userSchame.pre("save" , async function(){
//     console.log(this , "befour pre");
//     this.password =await new Hash().generateHash({text:this.password});
//     console.log(this , "after pre");
// })

const userModel = mongoose.model<IUser>("User" , userSchame);
export default userModel