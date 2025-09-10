import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Enum, Loading } from "../../component/customComponent";
import { EduDevPlanModel, TitleModel } from "../../models/base";
import { Row } from "reactstrap";
import XLSX from "xlsx";
const edu_dev_plan_model = new EduDevPlanModel();
const title_model = new TitleModel();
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
      let eduDevPlanData = await edu_dev_plan_model.getEduDevPlanBy();
      let titleData = await title_model.getTitleBy();
      this.setState({
        eNumEduDevPlanType: titleData.eNum.enum_edu_dev_plan_type,
        eduDevPlanData: eduDevPlanData.data,
        loading: false,
      });
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await edu_dev_plan_model.deleteEduDevPlanById({
            edu_dev_plan_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData();
            });
          } else {
            this.setState(
              {
                loading: false,
              },
              () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                });
              }
            );
          }
        });
    });
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/edu-dev-plan/detail/${event.data.edu_dev_plan_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };
  

  exportExcel = async () => {
    this.setState({ loading: true }, async () => {
      const data = [
        ["ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์"], 
        ["รายงานข้อมูลแผนพัฒนาการศึกษาขององค์การบริหารส่วนจังหวัดนครราชสีมา ทุกประเภท ทุกปีงบประมาณ"],[],
        ["ลำดับที่", "ชื่อแผนพัฒนาการศึกษา", "ประจำปี", "ประเภทแผน", "รายละเอียด"]];
      this.state.eduDevPlanData?.forEach((item, idx) => {
        let plan_type = (Enum.enum_edu_dev_plan_type.find((val) => item.plan_type == val.id) || {}).name
        const row = [
          idx + 1,
          item.edu_dev_plan_name,
          item.edu_dev_plan_year,
          plan_type,
        ];
        data.push(row);
      });
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "รายงานข้อมูลแผนพัฒนาการศึกษา.xlsx");
      this.setState({ loading: false });
    });
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION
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
        {permission_add === 1 ? (
        <span style={{display:"flex"}}>
          <Link style={{ textDecoration: "none" }} to="/edu-dev-plan/insert">
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "auto" }}
              className={""}
              label="เพิ่ม"
              severity="success"
              rounded
              size="small"
            />
          </Link>
          <Button
               type="submit"
               style={{ display: "flex", marginLeft: "1rem" }}
               className={""}
               label="Download Excel"
               severity="primary"
               rounded
               size="small"
              onClick={() => {
                this.exportExcel();
              }}
            />
        </span>
        ) : null}
      </div>
    );

    let items = [];
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/edu-dev-plan/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/edu-dev-plan/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const ftEduDevPlanType = (rowData) => {
      let nameType = "";
      this.state.eNumEduDevPlanType.forEach((e) => {
        if (rowData.plan_type == e.id) {
          nameType = e.name;
        }
      });
      return nameType;
    };

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.eduDevPlanData ? (
          <>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
            >
              <Link
                style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
                to="/"
              >
                หน้าหลัก
              </Link>
              <Typography component="div" style={{ fontWeight: "bold" }}>
                ข้อมูลแผนพัฒนาการศึกษา
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลแผนพัฒนาการศึกษา" className={"shadow-3"}>
              <Row>
                <DataTable
                  value={this.state?.eduDevPlanData}
                  tableStyle={{ minWidth: "50rem" }}
                  paginator
                  selectionMode="single"
                  selection={this.state.selectedProduct}
                  onSelectionChange={(e) =>
                    this.setState({ selectedProduct: e.value })
                  }
                  onRowSelect={this.onRowSelect}
                  rows={10}
                  rowsPerPageOptions={[10, 20, 30, 50]}
                  header={header}
                  globalFilter={this.state.global_filter}
                  size="small"
                  className={"text-center"}
                >
                  <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
                  <Column field="edu_dev_plan_name" sortable header="ชื่อแผนการศึกษา"></Column>
                  <Column field="edu_dev_plan_year" sortable header="ประจำปี"></Column>
                  <Column field={ftEduDevPlanType} header="ประเภทแผน"></Column>
                  <Column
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
                            this.menu.toggle(event);
                            this.setState({ idSet: rowData.edu_dev_plan_table_uuid });
                          }}
                          aria-controls="popup_menu"
                          aria-haspopup
                        />
                      </div>
                    )}
                  />
                </DataTable>
              </Row>
            </Card>
          </>
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
