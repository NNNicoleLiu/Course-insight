import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import logo from '../../assets/logo.png';
import EmailLogo from '../../assets/EmailLogo.png';
import PasswordLogo from '../../assets/PasswordLogo.png';
import Calendar from '../../components/Calendar';
import ProgressComponent from '../../components/Progress';
import { sendVerificationCode, resetPassword } from '../../api';
import { useNavigate } from 'react-router-dom';

const ForgetPasswordForm = () => {
  const [showModal, setShowModal] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [countdown, setCountdown] = useState(120);
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isVerificationSuccessful, setIsVerificationSuccessful] = useState(
    false
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (showModal && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [showModal, countdown]);

  const handleSendVerificationCode = async () => {
    await sendVerificationCode(email);
    setShowModal(true);
    setCountdown(120);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleVerify = async () => {
    setIsVerificationSuccessful(true);
    setShowModal(false);
    setShowResetPassword(true);
  };

  const handleResetPassword = async () => {
    if (!isVerificationSuccessful) {
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const data = {
        mail: email,
        password: newPassword,
        passwordConfirm: confirmPassword,
      };

      const response = await resetPassword(data);
      if (response.message) {
        alert(response.message);
        setShowResetPassword(false);
        navigate('/login');
      }
    } catch (error) {
      alert(error.message || 'An error occurred');
    }
  };

  const handleResendCode = () => {
    setCountdown(120);
  };

  return (
    <ForgetPasswordContainer>
      <FormContainer>
        <FormSection>
          <LogoContainer>
            <Logo src={logo} alt='logo' />
            <Title>COURSE INSIGHT AND SKILLS ALIGNMENT PLATFORM</Title>
          </LogoContainer>
          <SubTitle>
            Please enter your email address and we will send you a verification
            code.
          </SubTitle>
          <InputContainer>
            <InputIcon src={EmailLogo} alt='Email Icon' />
            <Input
              type='email'
              placeholder='Email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </InputContainer>
          <Button onClick={handleSendVerificationCode}>
            Send Verification Code
          </Button>
          <Footer>
            <Link href='/login'>Return to Login</Link>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            <Link href='/register'>New User Registration</Link>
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
      </FormContainer>
      <Modal show={showModal}>
        <ModalContent>
          <CloseButton onClick={handleCloseModal}>&times;</CloseButton>
          <VerifyContent>
            <h4>
              Please enter the verification code sent to your email address.
            </h4>
          </VerifyContent>
          <InputContainer>
            <EmailVerifyIconStyled src={EmailLogo} alt='Email Icon' />
            <Input
              type='text'
              placeholder='Verification Code'
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
            />
            {countdown > 0 ? (
              <CountdownTimer>{`${Math.floor(countdown)}s`}</CountdownTimer>
            ) : (
              <CountdownTimer>Expired</CountdownTimer>
            )}
          </InputContainer>
          <Button onClick={handleVerify}>Verify</Button>
          <Footer>
            Haven't received the code?{' '}
            <Link href='#' onClick={handleResendCode}>
              Resend Code
            </Link>
          </Footer>
        </ModalContent>
      </Modal>
      {showResetPassword && (
        <Modal show={showResetPassword}>
          <ModalContent>
            <CloseButton onClick={() => setShowResetPassword(false)}>
              &times;
            </CloseButton>
            <VerifyContent>
              <h4>Please enter your new password.</h4>
            </VerifyContent>
            <InputContainer>
              <InputIcon src={PasswordLogo} alt='Password Icon' />
              <Input
                type='password'
                placeholder='New Password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </InputContainer>
            <InputContainer>
              <InputIcon src={PasswordLogo} alt='Password Icon' />
              <Input
                type='password'
                placeholder='Confirm New Password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </InputContainer>
            <Button onClick={handleResetPassword}>Reset Password</Button>
          </ModalContent>
        </Modal>
      )}
    </ForgetPasswordContainer>
  );
};

const ForgetPasswordContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;

  @media (max-width: 768px) {
    padding: 10px;
  }
`;

const FormContainer = styled.div`
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: row;
  overflow: hidden;
  height: 700px;
  max-width: 1200px;
  border-radius: 8px;
  width: 100%;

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

const InputContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 378px;
  margin-top: 24px;
  margin-bottom: 24px;
  margin-left: 50px;

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const InputIcon = styled.img`
  position: absolute;
  left: 10px;
  top: 79%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
`;

const EmailVerifyIconStyled = styled.img`
  position: absolute;
  left: 10px;
  top: 69%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-top: 24px;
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

  &:hover {
    background-color: #e0a800;
  }

  @media (max-width: 768px) {
    margin-left: 0px;
  }
`;

const Footer = styled.div`
  margin-top: 16px;
  font-size: 14px;
  text-align: left;
  margin-left: 50px;

  @media (max-width: 768px) {
    margin-left: 0;
  }
`;

const LogoContainer = styled.div`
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
  margin-top: 24px;
  margin-left: 50px;
  margin-right: 80px;
  font-size: 16px;
  color: #333;
  float: left;
  font-family: Arial, sans-serif;
  font-weight: bold;

  @media (max-width: 768px) {
    margin-left: 0;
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

const Modal = styled.div`
  display: ${(props) => (props.show ? 'block' : 'none')};
  position: fixed;
  z-index: 1;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: rgba(0, 0, 0);
  background-color: rgba(0, 0, 0, 0.4);
  padding-top: 60px;

  @media (max-width: 768px) {
    padding-top: 0;
  }
`;

const ModalContent = styled.div`
  background-color: #fefefe;
  margin: 5% auto;
  padding: 30px;
  border: 1px solid #888;
  width: 80%;
  max-width: 500px;
  border-radius: 10px;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const CloseButton = styled.span`
  color: #aaa;
  float: right;
  font-size: 28px;
  font-weight: bold;

  &:hover,
  &:focus {
    color: black;
    text-decoration: none;
    cursor: pointer;
  }
`;

const VerifyContent = styled.div`
  text-align: left;
  margin-left: 50px;
`;

const CountdownTimer = styled.span`
  position: absolute;
  right: 10px;
  top: 68%;
  transform: translateY(-50%);
  color: #aaa;
  font-size: 14px;
`;

export default ForgetPasswordForm;
