import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataTable, Column, Menu } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { AcademicYearModel, TitleModel } from "../../models/base";
import { Row } from "reactstrap";

const academic_year_model = new AcademicYearModel();
const title_model = new TitleModel();
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      academic: [],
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
      let academic_year = await academic_year_model.getAcademicYearBy();
      let titleData = await title_model.getTitleBy()
      this.setState({
        academic_year: academic_year.data,
        eNumAcademicTerm: titleData.eNum.enum_academic_term,
      });
      this.state.loading = false;
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await academic_year_model.deleteAcademicYearById({
            academic_year_table_uuid: code,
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
        })}
    );
  };
  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }
  onRowSelect = (event) => {
    this.props.history.push(
      `/academic-year/detail/${event.data.academic_year_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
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
        <span>
          <Link style={{ textDecoration: "none" }} to="/academic-year/insert">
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
          this.props.history.push(`/academic-year/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/academic-year/update/${this.state.idSet}`);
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
    const formatDateStart = (rowData) => {
      var start_date = dateFormat.toFormat(rowData.start_date, "DD/MM/YYYY");
      return start_date;
    };
    const formatDateEnd = (rowData) => {
      var end_date = dateFormat.toFormat(rowData.end_date, "DD/MM/YYYY");
      return end_date;
    };

    const ftTerm = (rowData) => {
      let nameTerm = "";
      this.state.eNumAcademicTerm.forEach((e) => {
        if (rowData.academic_year_term == e.id) {
          nameTerm = e.name;
        }
      });
      return nameTerm;
    };
    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component='div' style={{ fontWeight: "bold" }}>ข้อมูลปีการศึกษา</Typography>
        </Breadcrumbs>
        <Row>
          <Card title="ข้อมูลปีการศึกษา"  className="shadow-3">
            <DataTable
              value={this.state?.academic_year}
              tableStyle={{ minWidth: "50rem" }}
              selectionMode="single"
              selection={this.state.selectedProduct}
              onSelectionChange={(e) =>
                this.setState({ selectedProduct: e.value })
              }
              onRowSelect={this.onRowSelect}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
              <Column field="school_name" sortable header="โรงเรียน"></Column>
              <Column field="academic_year_name" sortable header="ปีการศึกษา"></Column>
              <Column field={ftTerm}  header="ภาคเรียน"></Column>
              <Column
                field={formatDateStart}
                header="วันเริ่มการศึกษา"
              ></Column>
              <Column field={formatDateEnd}  header="วันสิ้นสุดการศึกษา"></Column>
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
                          idSet: rowData.academic_year_table_uuid,
                        });
                      }}
                      aria-controls="popup_menu"
                      aria-haspopup
                    />
                  </div>
                )}
              />
            </DataTable>
          </Card>
        </Row>
      </>
    );
  }
}

export default ViewComponent;
