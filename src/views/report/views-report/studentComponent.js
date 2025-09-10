import React from 'react';

class StudentComponent extends React.Component {
  render() {
    const { clickedData } = this.props;
    return (
      <div>
        <h1>Student Component</h1>
        <p>Clicked Student UUIDs: {clickedData}</p>
        {/* ใส่โค้ดสำหรับการแสดงข้อมูลนักเรียนที่คุณต้องการ */}
      </div>
    );
  }
}

export default StudentComponent;
