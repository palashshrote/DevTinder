export const adminAuth = (req, res, next) => {
    const token = "dxyz";
    if(token === "xyz") next();
    else res.status(401).send("Unauthorized");
}

const userAuth = (req, res, next) => {
    const token = "xyz";
    if(token === "xyz") next();
    else res.status(401).send("Unauthorized");
}