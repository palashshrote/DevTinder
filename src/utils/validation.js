import validator from 'validator';

export const validateSignUpData = (req) => {
    const {firstName, lastName, emailId, password, age, gender} = req.body;

    if(!firstName || !lastName) {
        throw new Error("Name is not valid!");
    } else if(!validator.isEmail(emailId)) {
        throw new Error("Email is not valid!");
    } else if(!validator.isStrongPassword(password)) {
        throw new Error("Password is not strong enough!");
    }
 }

export const validateLoginData = (req) => {
    const {emailId, password} = req.body;
    if(!emailId) {
        throw new Error("Email is not valid!");
    } else if(!password) {
        throw new Error("Password is not valid!");
    } else if(!validator.isEmail(emailId)) {
        throw new Error("Email is not valid!");
    }
}