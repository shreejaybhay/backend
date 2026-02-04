import yup from "yup";

export const userSchema = yup.object().shape({
   username: yup.string().trim().min(3, "Username must be at least 3 characters").required("Username is required"),
   email: yup.string().email("Invalid email").required("Email is required"),
   password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
})

export const validateUser = (schema) => async (req, res, next) => {
   try {
      await schema.validate(req.body);
      next();
   } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
   }
}