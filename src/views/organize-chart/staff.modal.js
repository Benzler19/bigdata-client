import React from "react";
import { Button } from "reactstrap";
import { StaffModel } from "../../models";

import { Dropdown, Dialog } from "primereact";
const staff_model = new StaffModel();
class StaffModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      staff: [],
      staff_table_uuid: "",
    };
  }

  componentDidUpdate(props_old) {
    if (!props_old.show && this.props.show) {
      this._fetchData();
    }
  }

  _fetchData = async () => {
    let staff = await staff_model.getStaffBy({ org_case: 1 });
    this.setState({
      staff: staff.data,
    });
  };

  _handleSave = () => {
    let staff = this.state.staff?.find(
      (item) => item.staff_table_uuid === this.state.staff_table_uuid
    );

    // ถ้า staff เป็น undefined หรือไม่มีค่า ให้แจ้งเตือนก่อน
    if (!staff) {
      alert("กรุณาเลือกบุคลากรก่อนกด 'ยืนยัน'");
      return;
    }

    this.props.onSave({ staff });
    this._handleClose();
  };
  handleChange(event) {
    this.setState({
      staff_table_uuid: event.target.value,
    });
  }

  _handleClose = () => this.props.onClose();

  render() {
    return (
      <Dialog
        className="absolute"
        header="เลือกบุคลากร"
        visible={this.props.show}
        style={{ width: "50vw" }}
        onHide={() => this._handleClose()}
        draggable={false}
        footer={() => (
          <>
            <Button
              type="button"
              color="success"
              onClick={this._handleSave}
              disabled={!this.state.staff_table_uuid} // 🔹 ถ้ายังไม่เลือก จะกดไม่ได้
            >
              ยืนยัน
            </Button>
            <Button type="button" onClick={this._handleClose}>
              ยกเลิก
            </Button>
          </>
        )}
      >
        <Dropdown
          value={this.state.staff_table_uuid}
          onChange={(e) => {
            this.setState({ staff_table_uuid: e.target.value });
          }}
          options={this.state.staff}
          optionLabel={(option) =>
            `${option.first_name} ${option.last_name} (${option.position_name})`
          }
          optionValue="staff_table_uuid"
          placeholder="บุคลากร"
          className=" p-inputtext-sm col-12 p-0"
          style={{ height: "2.5rem" }}
          filter
        />
      </Dialog>
    );
  }
}

export default StaffModal;
