import React from 'react';
import styled from 'styled-components';
import logo from '../../assets/logo.png';
import PasswordLogo from '../../assets/PasswordLogo.png';
import EmailLogo from '../../assets/EmailLogo.png';
import VisibleLogo from '../../assets/VisibleLogo.png';
import InvisibleLogo from '../../assets/InvisibleLogo.png';
import Calendar from '../../components/Calendar';
import ProgressComponent from '../../components/Progress';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../api';

const LoginForm = () => {
  const [passwordVisible, setPasswordVisible] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleLogin = async () => {
    try {
      const response = await loginUser(email, password);
      if (response.error) {
        throw new Error(response.message);
      } else {
        localStorage.setItem('email', email);
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('role', response.role);
        navigate('/dashboard');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        alert('Password is required.');
      } else if (error.response && error.response.status === 401) {
        const message = error.response.data.message;
        if (
          message === 'No such a User! Invalid mail or password' ||
          message === 'Invalid mail or password'
        ) {
          alert(message);
        } else {
          alert('An unknown error occurred.');
        }
      } else {
        alert(error.message || 'Invalid credentials');
      }
    }
  };

  return (
    <LoginContainer>
      <LoginFormContainer>
        <FormSection>
          <LogoContainer>
            <Logo src={logo} alt='logo' />
            <Title>COURSE INSIGHT AND SKILLS ALIGNMENT PLATFORM</Title>
          </LogoContainer>
          <SubTitle>Hi! Welcome back! Login to your account!</SubTitle>
          <InputContainer>
            <InputIcon src={EmailLogo} alt='Email Icon' />
            <Input
              type='email'
              placeholder='Email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </InputContainer>
          <PasswordContainer>
            <PasswordIcon src={PasswordLogo} alt='Password Icon' />
            <PasswordInput
              type={passwordVisible ? 'text' : 'password'}
              placeholder='Password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <TogglePasswordButton onClick={togglePasswordVisibility}>
              <img
                src={passwordVisible ? InvisibleLogo : VisibleLogo}
                alt='Toggle Password Visibility'
              />
            </TogglePasswordButton>
          </PasswordContainer>
          <Button onClick={handleLogin}>Login</Button>
          <Footer>
            New account? <Link href='/register'>Sign Up</Link>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;
            <Link href='/reset-password' style={{ marginLeft: 'auto' }}>
              Forget Password?
            </Link>
          </Footer>
        </FormSection>
        <InfoSection>
          <InfoSectionTitle>
            Unlock Your Potential with Course Insights and Skill Alignment!
          </InfoSectionTitle>
          <CalendarContainer>
            <Calendar />
          </CalendarContainer>
          <ProgressContainer>
            <ProgressComponent />
          </ProgressContainer>
          <InfoSectionEnd>
            Join us and explore the possibilities with Course Insights and Skill
            Alignment!
          </InfoSectionEnd>
        </InfoSection>
      </LoginFormContainer>
    </LoginContainer>
  );
};

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 700px;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  padding: 20px;

  @media (max-width: 768px) {
    padding: 10px;
  }
`;

const LoginFormContainer = styled.div`
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: row;
  overflow: hidden;
  height: 700px;
  max-width: 1200px;
  border-radius: 8px;
  width: 100%;
  background-color: #ffffff;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
`;

const FormSection = styled.div`
  padding: 60px;
  background-color: #ffffff;
  flex: 1;

  @media (max-width: 768px) {
    padding: 20px;
  }
`;

const InfoSection = styled.div`
  padding: 10px;
  background-color: #ffffff;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  @media (max-width: 768px) {
    display: none;
  }
`;

const InputContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 378px;
  margin-left: 50px;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const InputIcon = styled.img`
  position: absolute;
  left: 10px;
  top: 74%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
`;

const PasswordIcon = styled.img`
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
`;

const InfoSectionTitle = styled.p`
  font-size: 18px;
  font-weight: bold;
  text-align: left;
  font-family: Yeseva One, yesevaone, serif;
  margin-right: 150px;
  margin-top: 50px;
`;

const InfoSectionEnd = styled.p`
  font-size: 18px;
  font-weight: bold;
  text-align: right;
  font-family: Yeseva One, yesevaone, serif;
  margin-left: 150px;
  margin-bottom: 50px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const PasswordContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 378px;
  margin-left: 50px;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const PasswordInput = styled.input`
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const TogglePasswordButton = styled.button`
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 20px;
    height: 20px;
  }
`;

const Button = styled.button`
  width: 100%;
  max-width: 378px;
  padding: 12px;
  text-decoration: none;
  background-color: #ffcc01;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  margin-left: 50px;
  transition: all 0.3s ease-in-out;

  &:hover {
    transform: scale(1.05);
  }

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const Footer = styled.p`
  margin-top: 16px;
  margin-left: 50px;
  font-size: 14px;
  text-align: left;

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const LogoContainer = styled.div`
  margin-top: 0px;
  display: flex;
  height: 80px;
  width: 200px;
  align-items: left;
`;

const Logo = styled.img`
  width: 80px;
  height: 80px;
  float: left;
`;

const Title = styled.h1`
  margin-top: 12px;
  font-size: 11px;
  text-align: left;
  justify-content: center;
`;

const SubTitle = styled.h2`
  margin-left: 50px;
  margin-bottom: 24px;
  font-size: 16px;
  color: #333;
  float: left;
  font-family: Arial, sans-serif;
  font-weight: bold;

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const Link = styled.a`
  color: #007bff;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const CalendarContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: flex-start;
  margin-bottom: 16px;
`;

const ProgressContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
`;

export default LoginForm;
