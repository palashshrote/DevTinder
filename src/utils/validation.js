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

export const validateUpdateProfileData = (req) => {
    const ALLOWED_UPDATES = [
    "firstName",
    "lastName",
    "about",
    "skills",
    "photoUrl",
  ];
  const safeUpdateData = {};
  const rejectedFields = [];

  Object.keys(req.body).forEach((key) => {
    if (ALLOWED_UPDATES.includes(key)) {
      safeUpdateData[key] = req.body[key];
    } else {
      rejectedFields.push(key);
    }
  });

  if (Object.keys(safeUpdateData).length === 0) {
      throw new Error("The fields you want to update are not allowed");
  }
  if (rejectedFields.length > 0) {
    throw new Error("Rejected fields: " + rejectedFields.join(", "));
  }
  req.safeUpdateData = safeUpdateData;
  req.rejectedFields = rejectedFields;

}