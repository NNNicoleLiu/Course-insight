import React from 'react';
import styled, { keyframes } from 'styled-components';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo_home.png';
import homepageImage from '../../assets/HomePage_pic.png';
import { Typography, Container, Box, Button } from '@mui/material';

const floatIn = keyframes`
0% {
  opacity: 0;
  transform: translateY(-20px);
}
100% {
  opacity: 1;
  transform: translateY(0);
}
`;

const HomeContainer = styled(Container)`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-width: 100%;
  align-items: center;
  justify-content: flex-start;
  background-color: #ffcc01;
  color: #000;
  padding: 20px;
`;

const HeadContainer = styled(Box)`
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
`;

const Logo = styled('img')`
  height: 100px;
  width: 100px;
  margin-left: 80px;
`;

const Header = styled(Box)`
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: center;
  margin-top: 10px;
  padding: 20px;
  background-color: #ffcc01;
  font-family: 'PT Serif', serif;

  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const Title = styled(Typography)`
  font-size: 32px;
  font-weight: bold;
  font-family: Arial, sans-serif;

  @media (max-width: 768px) {
    font-size: 24px;
    text-align: center;
  }
`;

const ButtonContainer = styled(Box)`
  display: flex;
  gap: 20px;
  align-items: center;
`;

const CustomButton = styled(Button)`
  && {
    height: 40px;
    width: 100px;
    text-decoration: none;
    color: #fff;
    background-color: ${(props) => (props.primary ? '#555' : '#9e00ff')};
    border-radius: 5px;
    font-weight: bold;
    font-size: 16px;
    font-family: Arial, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease-in-out;

    &:hover {
      transform: scale(1.05);
      background-color: ${(props) => (props.primary ? '#333' : '#8200cc')};
    }

    &:focus {
      outline: 3px solid #ffcc01;
      outline-offset: 2px;
    }

    @media (max-width: 768px) {
      font-size: 14px;
    }
  }
`;

const ContentContainer = styled(Box)`
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin-top: 20px;

  @media (max-width: 1168px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
`;

const HomeImage = styled('img')`
  max-width: 100%;
  height: 400px;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  animation: ${floatIn} 1.5s ease-in-out;

  @media (max-width: 1168px) {
    height: auto;
    width: 100%;
  }
`;

const TextContainer = styled(Box)`
  // padding: 20px;
  font-size: 16px;
  font-weight: 800;
  width: 300px;
  height: 400px;
  margin-left: 50px;

  @media (max-width: 768px) {
    margin-left: 0px;
    width: auto;
    height: 400px;
  }

  p {
    opacity: 0;
    animation: ${floatIn} 1s ease-in-out forwards;
    animation-delay: ${({ index }) => index * 0.3}s;
    font-family: monospace;
    line-height: 1.2;

    @media (max-width: 1168px) {
      font-size: 16px;
      text-align: center;
      width: 100%;
    }
  }
`;

const Home = () => {
  const textContent = [
    'Enhance your academic journey with our platform.',
    'Aggregate course information, get AI-driven summaries,',
    'and assess your skill alignment with project requirements.',
    'Streamline communication and save time for the whole class.',
    'Optimize your learning experience right now!',
  ];

  return (
    <HomeContainer>
      <HeadContainer>
        <Link to='/'>
          <Logo src={logo} alt='Logo' />
        </Link>
        <ButtonContainer>
          <CustomButton component={Link} to='/register' primary>
            SIGN UP
          </CustomButton>
          <CustomButton component={Link} to='/login'>
            LOGIN
          </CustomButton>
        </ButtonContainer>
      </HeadContainer>
      <Header>
        <Title
          variant='h4'
          style={{ fontFamily: 'monospace', fontWeight: 'bold' }}
        >
          COURSE INSIGHT AND SKILLS ALIGNMENT PLATFORM
        </Title>
      </Header>
      <ContentContainer>
        <Box>
          <HomeImage src={homepageImage} alt='Home Page' />
        </Box>
        <TextContainer>
          {textContent.map((text, index) => (
            <Typography
              key={index}
              variant='body1'
              style={{ fontSize: '22px' }}
              index={index}
            >
              {text}
            </Typography>
          ))}
        </TextContainer>
      </ContentContainer>
    </HomeContainer>
  );
};

export default Home;
