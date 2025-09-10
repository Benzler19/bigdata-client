import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { SchoolBudgetModel, TitleModel } from "../../../models/base";
import { Row } from "reactstrap";
const school_budget_model = new SchoolBudgetModel();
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
      schoolBudgetData:[]
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      const { location } = this.props;
      const { state } = location;
      console.log('state', state)
      const uuid = state ? state.receivedData : null;
      let code = state ? state.type : null;
      let schoolBudgetData
      if (uuid){
         schoolBudgetData = await school_budget_model.getSchoolBudgetBy({
          school_table_uuid:uuid
         });
      }else{
        schoolBudgetData = await school_budget_model.getSchoolBudgetBy();
      }
      console.log('schoolBudgetData', schoolBudgetData)
      let data_filter
      if (code == 1) {
        data_filter = schoolBudgetData.data.filter((row) => {
          return row.school_name != "สำนักศึกษา";
        });

      } else if (code == 2) {
        data_filter = schoolBudgetData.data.filter((row) => {
          return row.school_name == "สำนักศึกษา";
        });
      }
      let titleData = await title_model.getTitleBy();
      this.setState({
        schoolBudgetData: data_filter,
        eNumSchoolBudgetType: titleData.eNum.enum_school_budget_type,
      });
      this.state.loading = false;
    });

  _onDelete = (code) =>
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await school_budget_model.deleteSchoolBudgetById({
            school_budget_table_uuid: code,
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

  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }
  checkType = (rowData) => {
    var dataType = "";
    this.state.eNumSchoolBudgetType.forEach((e) => {
      if (rowData.school_budget_type == e.id) {
        dataType = e.name;
      }
    });
    return dataType;
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/school-budget/detail/${event.data.school_budget_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };
  formatCurrency = (value) => {
    return new Intl.NumberFormat("th-TH").format(value);
  };

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_add,
    } = this.props.PERMISSION;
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
    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/school-budget/detail/${this.state.idSet}`);
        },
      });
    }

    return (
      <>
        <Loading show={this.state.loading} />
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
            ข้อมูลการจัดสรรงบประมาณโรงเรียน
          </Typography>
        </Breadcrumbs>
        <Card title="การจัดสรรงบประมาณโรงเรียน" className={"shadow-3"}>
          <Row>
            <DataTable
              size={"small"}
              value={this.state?.schoolBudgetData}
              tableStyle={{ minWidth: "50rem" }}
              rows={10}
              selectionMode="single"
              selection={this.state.selectedProduct}
              onSelectionChange={(e) =>
                this.setState({ selectedProduct: e.value })
              }
              onRowSelect={this.onRowSelect}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              paginator
            >
              <Column
                field=""
                header="ลำดับ"
                body={(row, idx) => idx.rowIndex + 1}
              ></Column>
              <Column
                field="school_name"
                sortable
                header="ชื่อโรงเรียน"
              ></Column>
              <Column
                field="budget"
                header="งบประมาณ"
                body={(rowData) => this.formatCurrency(rowData.school_budget)}
              ></Column>
              {/* <Column field="school_budget" sortable header="งบประมาณ"></Column> */}
              <Column
                field="school_budget_year"
                sortable
                header="ปีงบประมาณ"
              ></Column>
              <Column field={this.checkType} header="ประเภทงบประมาณ"></Column>
              <Column field="description" sortable header="รายละเอียด"></Column>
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
                        this.setState({
                          idSet: rowData.school_budget_table_uuid,
                        });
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
    );
  }
}

export default ViewComponent;
