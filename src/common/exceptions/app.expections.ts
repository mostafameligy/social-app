
interface IError{
    message :string,
    status:number,
    cause?:unknown
}

export class ErrorException extends Error implements IError{
    constructor(message:string  , public status:number , cause?:unknown ){
        super(message , {cause})
        
        this.name = this.constructor.name
    }
}


export class BadRequestException extends ErrorException {
    constructor(message?:string , cause?:unknown ){
        super(  message||"bad request", 400  , {cause} )
    }
}
export class ConflictException extends ErrorException {
    constructor(message?:string , cause?:unknown ){
        super(   message||"ConflictException", 409 , {cause} )
    }
}
export class NotFoundException extends ErrorException {
    constructor(message?:string , cause?:unknown ){
        super(    message||"NotFoundException" ,404, {cause} )
    }
}