import React from "react";
import { Button, Toast, InputText } from "primereact";
import { Dialog } from "primereact/dialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { ConfirmPopup, confirmPopup } from "primereact/confirmpopup";
import { Row, Col } from "../../../component/customComponent";
import { SubDirectorModel, AcademicYearModel } from "../../../models";
import dateFormat from "../../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../../utils/date-thai-calendar/thai";
import thai_th from "../../../utils/date-thai-calendar/thai_th";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";
import { Loading } from "../../../component/customComponent";
import { create } from "@mui/material/styles/createTransitions";
import update from "../update";

const sub_director_model = new SubDirectorModel();
const academic_year_model = new AcademicYearModel();

let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class SubDirectorModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      sub_director: [],
      loading: false,
      editingRows: {},
    };
  }

  componentDidUpdate(props_old) {
    if (!props_old.show && this.props.show) {
      this._fetchData();
    }
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let subDirectorData = await sub_director_model.getSubDirectorBy({
        school_table_uuid: this.props.school_id,
      });
      let academic_year = await academic_year_model.getAcademicYearBy({ school_table_uuid: this.props.school_id });
      this.setState({
        sub_director: subDirectorData.data,
        academic_year: academic_year.data,
        school_table_uuid: this.props.school_id,
      });
    });

  _handleClose = () => this.props.onClose();
  handleSubmit = (e) => {
    e.preventDefault();
  };
  checkSubmit = (data) => {
    if (data.sub_director_name === "" || data.start_date === "" || data.academic_year_table_uuid === "") {
      this.toast.show({
        severity: "warn",
        summary: "กรอกข้อมูลไม่ครบ",
        detail: "กรุณากรอกข้อมูลครบถ้วน",
        life: 3000,
      });
      return false;
    }
    return true;
  };

  onRowEditComplete = async (e) => {
    const { newData } = e;
    const isValid = this.checkSubmit(newData);
    if (!isValid) return;
    try {
      let result;
      if (!newData.sub_director_table_uuid) {
        newData.create_by = username;
        result = await sub_director_model.insertSubDirector({
          school_table_uuid: this.state.school_table_uuid,
          ...newData,
        });
        if (result?.require) {
          // const updatedDirector = [...this.state.sub_director];
          // updatedDirector[0] = {
          //   ...newData,
          //   sub_director_table_uuid: result?.data?.sub_director_table_uuid || "",
          // };
          // this.setState({ sub_director: updatedDirector });
          this._fetchData();
          this.toast.show({ severity: "success", summary: "สำเร็จ", detail: "เพิ่มข้อมูลสำเร็จ" });
        }
      } else {
        newData.update_by = username;
        result = await sub_director_model.updateSubDirectorById({
          // sub_director_table_uuid: newData.sub_director_table_uuid,
          // school_table_uuid: this.state.school_table_uuid,
          // update_by: username,
          ...newData,
        });
        if (result?.require) {
          // const updatedDirector = this.state.sub_director.map((item) =>
          //   item.sub_director_table_uuid === newData.sub_director_table_uuid ? newData : item
          // );
          // this.setState({ sub_director: updatedDirector });
          this._fetchData();
          this.toast.show({ severity: "success", summary: "สำเร็จ", detail: "แก้ไขข้อมูลสำเร็จ" });
        }
      }
    } catch (err) {
      console.error(err);
      this.toast.show({ severity: "error", summary: "ผิดพลาด", detail: "บันทึกข้อมูลไม่สำเร็จ" });
    }
  };

  textEditor = (options) => {
    return <InputText type="text" value={options.value || ""} onChange={(e) => options.editorCallback(e.target.value)} className="text-xs h-2rem" />;
  };

  calendarEditor = (options) => {
    return (
      <DatePicker
        value={dateFormat.toFormat(options.value, "DD/MM/YYYY") || ""}
        style={{
          height: "2rem",
          width: "100%",
          backgroundColor: "white",
        }}
        className="p-inputtext-sm col-12 z-5"
        calendar={thai}
        locale={thai_th}
        placeholder="วัน/เดือน/ปี"
        sort
        Single
        onOpenPickNewDate={false}
        monthYearSeparator="  |  "
        showOtherDays
        format="DD/MM/YYYY"
        onChange={(e) => options.editorCallback(e?.format?.("YYYY-MM-DD"))}
        calendarPosition="bottom-center"
        required={true}
      />
    );
  };

  dropdownEditor = (options) => {
    return (
      <Dropdown
        value={options.value || ""}
        options={this.state.academic_year}
        onChange={(e) => {
          const ay = this.state.academic_year.find((a) => a.academic_year_table_uuid === e.value);
          options.editorCallback(e.value);
          options.rowData.year_start = ay ? `${ay.academic_year_name}/${ay.academic_year_term}` : "";
          this.setState({ sub_director: [...this.state.sub_director] });
        }}
        optionLabel={(o) => `${o.academic_year_name}/${o.academic_year_term}`}
        optionValue="academic_year_table_uuid"
        className="h-2rem"
      />
    );
  };

  dropdownYearEndEditor = (options) => (
    <Dropdown
      value={options.value || ""}
      options={this.state.academic_year}
      onChange={(e) => {
        const ay = this.state.academic_year.find((a) => a.academic_year_table_uuid === e.value);
        options.editorCallback(e.value);
        options.rowData.year_end = ay ? `${ay.academic_year_name}/${ay.academic_year_term}` : "";
        this.setState({ sub_director: [...this.state.sub_director] });
      }}
      optionLabel={(o) => `${o.academic_year_name}/${o.academic_year_term}`}
      optionValue="academic_year_table_uuid"
      className="h-2rem"
    />
  );

  handleAddRow = () => {
    const newRow = {
      temp_uuid: uuidv4(),
      sub_director_table_uuid: "",
      sub_director_name: "",
      academic_year_start: "",
      academic_year_end: "",
      start_date: "",
      end_date: "",
      isNew: true,
      create_by: username,
    };

    this.setState((prevState) => ({
      sub_director: [newRow, ...prevState.sub_director],
      editingRows: {
        [newRow.temp_uuid]: true,
      },
    }));
  };

  handleCancelEdit = ({ data }) => {
    this.setState((prev) => {
      const updated = { ...prev.editingRows };
      delete updated[data.temp_uuid];

      return {
        sub_director: data.isNew ? prev.sub_director.filter((r) => r.temp_uuid !== data.temp_uuid) : prev.sub_director,
        editingRows: updated,
      };
    });
  };

  accept = async (data) => {
    try {
      const res = await sub_director_model.deleteSubDirectorById(data);
      if (res.require) {
        this.toast.show({ severity: "success", summary: "เสร็จสิ้น", detail: "ลบข้อมูลเสร็จสิ้น" });
        this._fetchData();
      } else {
        this.toast.show({ severity: "warn", summary: "เกิดข้อผิดพลาด", detail: "กรุณาลองใหม่อีกครั้ง" });
      }
    } catch (error) {
      console.log(error);
    }
  };

  confirmDelete = (event, data) => {
    confirmPopup({
      target: event.currentTarget,
      message: "ยืนยันที่จะลบหรือไม่?",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
      rejectLabel: "ไม่",
      acceptLabel: "ใช่",
      accept: () => this.accept(data),
      // reject,
    });
  };

  render() {
    return (
      <>
        <Toast ref={(el) => (this.toast = el)} />
        <Dialog
          className="z-auto"
          header="รองผู้อำนวยการสถานศึกษา"
          visible={this.props.show}
          style={{ width: "60vw", height: "85vh" }}
          onHide={() => this._handleClose()}
          draggable={false}
          footer={() => (
            <>
              {/* <Button type="submit" severity="primary" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} /> */}
              <Button type="" severity="secondary" className={"m-1"} label="ปิด" onClick={() => this._handleClose()} />
            </>
          )}
        >
          <Button
            label="เพิ่ม"
            icon="pi pi-plus"
            className="mb-2"
            severity="success"
            onClick={this.handleAddRow}
            disabled={this.state.sub_director[0]?.isNew == true}
          />
          <div className="font-italic">กรุณาบันทึกข้อมูลให้เสร็จสิ้นก่อนเพิ่มข้อมูลใหม่อีกครั้ง</div>
          <DataTable
            // value={this.state.sub_director}
            value={this.state.sub_director.map((item) => ({
              ...item,
              rowKey: item.sub_director_table_uuid || item.temp_uuid,
            }))}
            responsiveLayout="stack"
            editMode="row"
            dataKey="rowKey"
            onRowEditComplete={this.onRowEditComplete}
            // editingRows={this.state.editingRows}
            // onRowEditChange={this.onRowEditChange}
            onRowEditCancel={this.handleCancelEdit}
            paginator
            rows={5}
            rowsPerPageOptions={[5, 10, 25, 50]}
          >
            <Column
              field="sub_director_name"
              header={
                <span>
                  ชื่อ-สกุล <span style={{ color: "red" }}>*</span>
                </span>
              }
              editor={(options) => this.textEditor(options)}
            ></Column>

            <Column
              field="start_date"
              header={
                <span>
                  วันที่รับตำแหน่ง <span style={{ color: "red" }}>*</span>
                </span>
              }
              editor={(options) => this.calendarEditor(options)}
            ></Column>
            <Column field="end_date" header="วันที่สิ้นสุดตำแหน่ง" editor={(options) => this.calendarEditor(options)}></Column>
            <Column
              field="academic_year_start"
              header={
                <span>
                  ปีการศึกษาที่เริ่ม <span style={{ color: "red" }}>*</span>
                </span>
              }
              body={(rowData) => rowData.year_start || ""}
              editor={(options) => this.dropdownEditor(options)}
            ></Column>
            <Column
              field="academic_year_end"
              header={<span>ปีการศึกษาที่สิ้นสุด</span>}
              body={(rowData) => rowData.year_end || ""}
              editor={(options) => this.dropdownYearEndEditor(options)}
            ></Column>
            <Column rowEditor style={{ fontSize: "0.7rem", textAlign: "center" }}></Column>
            <Column
              body={(rowData) =>
                rowData.sub_director_table_uuid ? (
                  <div>
                    <ConfirmPopup />
                    <Button
                      label=""
                      icon="pi pi-trash"
                      severity="danger"
                      onClick={(e) => this.confirmDelete(e, rowData)}
                      rounded
                      text
                      size="small"
                      className="p-0 w-2rem h-2rem"
                    />
                  </div>
                ) : null
              }
            />
          </DataTable>
        </Dialog>
      </>
    );
  }
}

export default SubDirectorModal;
