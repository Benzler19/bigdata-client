import React from "react";
import {
  Button,
  Toast,
  InputText,
  Dialog,
  Password,
  Dropdown,
} from "primereact";
import { UserModel, RoleModel } from "../../models";
import { Row, Col } from ".";

const user_modal = new UserModel();
const role_modal = new RoleModel();

class InsertModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      username: "",
      password: "",
      check_ins: 0,
      school_table_uuid: localStorage.getItem("school_table_uuid") || null,
      roleData: [],
    };
  }

  componentDidUpdate(prevProps) {
    if (!prevProps.show && this.props.show) {
      this._fetchData();
    }
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let user_update = await user_modal.getUserById({
        staff_table_uuid: this.props.id,
      });
      let roleStaff = this.props.role_staff
      let role = await role_modal.getRoleBy();
      let { username, user_table_uuid, role_id } = user_update.data[0] || {};
      let role_filter = role.data?.filter(item => item.role_id >= 4 && item.role_id != 7)
      // let role_filter = role.data?.filter(
      //   (item) =>
      //     item.role_id >= 4 &&
      //     item.role_id !== 7 &&
      //     item.school_table_uuid === this.state.school_table_uuid
      // );
      const schoolUuid = this.props.school_id;
      if (schoolUuid) {
        localStorage.setItem("school_table_uuid", schoolUuid);
      }
      let role_user = this.props.user;
      let role_school_id = this.props.role
      this.setState({
        role_id,
        // roleData: role_user == 7 ? role.data : role_filter, 
        roleData: this.props.role,
        username: user_update.data.length > 0 ? username : null,
        check_ins: user_update.data.length > 0 ? 1 : 0,
        staff_table_uuid: this.props.id,
        user_table_uuid,
        school_table_uuid: schoolUuid,
        loading: false, // Hide loading after data is set
      });
    });
  _handleClose = () => this.props.onClose();

  handleSubmit = (e) => {
    e.preventDefault();

    const value_to_use = {
      user_table_uuid: this.state.user_table_uuid,
      username: this.state.username,
      password: this.state.password,
      description: this.state.description,
      role_id: this.state.role_id,
      create_by: this.user_id,
      school_table_uuid: this.state.school_table_uuid,
      user_selected: this.state.staff_table_uuid,
    };
console.log('value_to_use :>> ', value_to_use);
    this.checkSubmit() &&
      this.setState({ loading: true }, async () => {
        let res;
        if (this.state.check_ins === 0) {
          res = await user_modal.insertUser(value_to_use);
        } else {
          res = await user_modal.updateUserById(value_to_use);
        }

        if (res.require) {
          this.setState({ loading: false }, () => {
            this.toast.show({
              severity: "success",
              summary: "บันทึกข้อมูลสำเร็จ",
              detail: "บันทึกข้อมูลสำเร็จ",
              life: 3000,
            });
            this._handleClose();
          });
        } else {
          this.setState({ loading: false }, () => {
            this.toast.show({
              severity: "warn",
              summary: "เกิดข้อผิดพลาด",
              detail: "กรุณาตรวจสอบก่อนบันทึกข้อมูล",
              life: 3000,
            });
          });
        }
      });
  };

  checkSubmit() {
    if (this.state.username === "" || this.state.username === undefined) {
      this.toast.show({
        severity: "warn",
        summary: "โปรดกรอกข้อมูลให้ครบถ้วน",
        detail: "กรอกชื่อผู้ใช้",
        life: 1500,
      });
      return false;
    } else {
      return true;
    }
  }
  render() {

    return (
      <>
        <Toast ref={(el) => (this.toast = el)} />
        <Dialog
          className="z-auto"
          header="ชื่อผู้ใช้งาน & รหัสผ่าน"
          visible={this.props.show}
          style={{ width: "85vh", height: "48vh" }}
          onHide={() => this._handleClose()}
          draggable={false}
          footer={() => (
            <>
              <Button
                type="submit"
                severity="primary"
                className={"m-1"}
                label="บันทึก"
                onClick={(e) => this.handleSubmit(e)}
              />
              <Button
                type=""
                severity="secondary"
                className={"m-1"}
                label="ยกเลิก"
                onClick={() => this._handleClose()}
              />
            </>
          )}
        >
          <Row>
            <Col md={6}>
              <label htmlFor="username">ชื่อผู้ใช้งาน</label>
              <br />
              <InputText
                id="username"
                className="p-inputtext-sm w-full"
                value={this.state.username || ""}
                onChange={(e) => this.setState({ username: e.target.value })}
                placeholder="example: username"
              />
            </Col>
            <Col md={6}></Col>
          </Row>
          <Row>
            <Col md={6}>
              <label htmlFor="username">รหัสผ่าน</label>
              <br />
              <Password
                inputClassName="w-full p-3 md:w-23rem h-3rem"
                placeholder="password"
                feedback={false}
                value={this.state.password}
                onChange={(e) => this.setState({ password: e.target.value })}
                toggleMask
              ></Password>
            </Col>
            <Col md={6}></Col>
          </Row>
          <Row>
            <Col md={6}>
              <label htmlFor="username">สิทธิ์การใช้งาน</label>
              <br />
                <Dropdown
                  style={{ height: "2.5rem" }}
                  className={"p-inputtext-sm col-12 p-0"}
                  value={parseInt(this.state.role_id) || ""}
                  options={this.state.roleData} 
                  onChange={(e) => this.setState({ role_id: e.target.value })}
                  optionLabel="role_name"
                  optionValue="role_id"
                  placeholder="สิทธิ์การใช้งาน"
                />
            </Col>
            <Col md={6}></Col>
          </Row>
        </Dialog>
      </>
    );
  }
}

export default InsertModal;
