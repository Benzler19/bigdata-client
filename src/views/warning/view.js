import React, { Component } from 'react';
import { Card,Image } from 'primereact';
import option from '../../assets/image/option.jpg'
class view extends Component {
  constructor(props) {
    super(props);

  }

  componentDidMount() {

  }
  

  render() {
    return (
      <div>
        <Card title={<hr/>} className="shadow-3 ">
          <div className='text-center'>
            <h1>กำลังปรับปรุงขออภัยในความไม่สะดวก</h1>
            <br/>
            <Image src = {option} width="500"></Image>
            </div>
          </Card>

      </div>
    )
  }
}

view.propTypes = {

};

export default view;