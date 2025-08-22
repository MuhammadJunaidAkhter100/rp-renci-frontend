import { LoginReq } from 'app/http/users/users.model'
import * as Yup from 'yup'

export type LoginForm = LoginReq

export const loginInitialValues: LoginForm = {
  email: '',
  password: '',
}

const errorMsg = 'Use 8 or more characters, and at least 1 number and symbol (like !@#$%^)'
export const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email format')
    .min(3, 'Minimum 3 symbols')
    .max(50, 'Maximum 50 symbols')
    .required('Email is required'),
  password: Yup.string()
   
})
