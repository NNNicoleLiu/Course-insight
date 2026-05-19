// developed by Nicole Liu
import React from 'react';
import { Box, Modal, Button } from '@mui/material';

const GroupModal = (props) => {
  // props: open, setOpen, msg
  const style = {
    width: '390px',
    bgcolor: 'white',
    boxShadow: 24,
    p: 3,
    margin: 'auto',
    mt: '200px',
  };

  const clickOk = () => {
    props.setOpen(false);
  };

  return (
    <Modal open={props.open}>
      <Box sx={style}>
        {props.msg}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            mt: 3,
          }}
        >
          <Button variant='contained' color='success' onClick={clickOk}>
            Ok
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default GroupModal;
