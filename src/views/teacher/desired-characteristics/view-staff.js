import React from "react";
import { Link } from "react-router-dom";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { ClassTimeModel } from "../../../models";
import { Row } from "reactstrap";
const class_time_model = new ClassTimeModel();
let user_local = localStorage.getItem("session-user");
const { role_id, staff_table_uuid } = JSON.parse(user_local);
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      if (role_id != "7" && role_id != "35") {
        this.props.history.push(`/desired-characteristics/view/${staff_table_uuid}`);
      }
      let staff = await class_time_model.getAdminClassTimeBy({
        staff_status: ["1", "2", "3"],
      });
      this.setState({
        staff: staff.data,
        loading: false,
      });
    });

  onRowSelect = (event) => {
    this.props.history.push(`/desired-characteristics/view/${event.data.staff_table_uuid}`);
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
    const { permission_delete, permission_edit } = this.props.PERMISSION;
    let items = [];
    if (permission_edit == "1") {
      items.push({
        label: "บันทึกการเรียน",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/desired-characteristics/view/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    );

    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บุคลากร
            </Typography>
          </Breadcrumbs>
          <Card title="ข้อมูลบุคลากรปัจจุบัน" className={"shadow-3"}>
            <Row>
              <DataTable
                value={this.state?.staff}
                tableStyle={{ minWidth: "50rem" }}
                paginator
                selectionMode="single"
                selection={this.state.selectedProduct}
                onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
                onRowSelect={this.onRowSelect}
                rows={10}
                rowsPerPageOptions={[10, 20, 30, 50]}
                header={header}
                globalFilter={this.state.global_filter}
                size="small"
                className={"text-center"}
              >
                <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                <Column field="first_name" header="ชื่อจริง"></Column>
                <Column field="last_name" header="นามสกุล"></Column>
                <Column field="position_name" header="ตำแหน่ง"></Column>
                <Column field="school_name" header="โรงเรียน"></Column>
                <Column field={(rowData) => (rowData.ingredient === "employee" ? "บุคลากรทางการศึกษา" : "บุคลากร")} header="ประเภท"></Column>

                <Column
                  field=""
                  header="การจัดการ"
                  body={(rowData) => (
                    <div>
                      <Button
                        label="รายละเอียด"
                        className="p-button-sm p-button-outlined p-button-secondary"
                        style={{ height: "2rem", weight: "0.5rem" }}
                        onClick={(event) => {
                          this.props.history.push(`/desired-characteristics/view/${rowData.staff_table_uuid}`);
                          this.setState({ idSet: rowData.staff_table_uuid });
                        }}
                        aria-controls="popup_menu"
                        aria-haspopup
                      />
                    </div>
                  )}
                />
                {/* <Column
                    field=""
                    header="การจัดการ"
                    body={(rowData) => (
                      <div>
                        <Menu
                          model={items}
                          popup
                          ref={(el) => (this.menu = el)}
                          id="popup_menu"
                        />
                        <Button
                          label=""
                          icon="pi pi-ellipsis-h"
                          className="p-button-sm p-button-outlined p-button-secondary"
                          style={{ height: "0.5rem", weight: "0.5rem" }}
                          onClick={(event) => {
                            this.menu.toggle(event)
                            this.setState({ idSet: rowData.staff_table_uuid })
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  /> */}
              </DataTable>
            </Row>
          </Card>
        </>
      </>
    );
  }
}

export default ViewComponent;
