import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
} from "primereact"
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Loading } from "../../component/customComponent"
import { ActivityModel,YearClassModel, TitleModel } from "../../models/base"
import { Col, FormGroup, Input, Row } from "reactstrap"
const activity_model = new ActivityModel()
const year_class_model = new YearClassModel();
const title_model = new TitleModel();

class ViewComponent extends React.Component {

  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let activity = await activity_model.getActivityBy()
      let year_class = await year_class_model.getYearClassBy()
      let titleData = await title_model.getTitleBy();

      this.setState({
        activity: activity.data,
        year_class: year_class.data,
        enumActivityType: titleData.eNum.enum_activity_type,

      })
    })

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
          const res = await activity_model.deleteActivityById({ activity_table_uuid: code })
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData();
            })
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
                })
              }
            )
          }
        })}
    )
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  onRowSelect = (event) => {
    this.props.history.push(
      `/activity/detail/${event.data.activity_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add,} =  this.props.PERMISSION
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
        <span >
          <Link style={{ textDecoration: 'none' }} to='/activity/insert'>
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
    )

    let items = []
    if (permission_view == '1' ) {
      items.push({
        label: 'รายละเอียด',
        icon: 'pi pi-plus',
        command: () => {
          this.props.history.push(`/activity/detail/${this.state.idSet}`)
        }
      })
    }
    if (permission_edit == '1' ) {
      items.push({
        label: 'แก้ไข',
        icon: 'pi pi-user-edit',
        command: () => {
          this.props.history.push(`/activity/update/${this.state.idSet}`)
        }
      })
    }
    if (permission_delete == '1' ) {
      items.push({
        label: 'ลบ',
        icon: 'pi pi-times',
        command: () => {
          this._onDelete(this.state.idSet)
        }
      })
    }
    const ftYearClass = (rowData) => {
      let year_class_name = "";
      this.state.year_class.forEach((e) => {
        if (rowData.activity_level == e.year_class_table_uuid) {
          year_class_name = e.year_class_name;
        }
      });
      return year_class_name;
    };
    const ftType = (rowData) => {
      let typeName = "";
      this.state.enumActivityType.forEach((e) => {
        if (rowData.activity_type == e.id) {
          typeName = e.name;
        }
      });
      return typeName;
    };
    return (
      <>
        {this.state.activity ?
          <>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
            >
              <Link style={{ textDecoration: 'none', color: "rgba(0, 0, 0, 0.6)" }} to="/" >
                หน้าหลัก
              </Link>
              <Typography component='div' style={{ fontWeight: "bold" }} >
                ข้อมูลกิจกรรมพัฒนาผู้เรียน
              </Typography>
            </Breadcrumbs>
            <Card title="ข้อมูลกิจกรรมพัฒนาผู้เรียน" className="shadow-3" >
              <Row>
                <DataTable
                  value={this.state?.activity}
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
                  <Column field="activity_code" sortable header="รหัสประจำกิจกรรม"></Column>
                  <Column field="activity_name" sortable header="ชื่อกิจกรรม"></Column>
                  <Column field={ftType} sortable header="ประเภทกิจกรรม"></Column>
                  <Column field={ftYearClass} sortable header="ระดับชั้น"></Column>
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
                            this.menu.toggle(event)
                            this.setState({ idSet: rowData.activity_table_uuid })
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
          : null}
      </>
    )
  }
}

export default ViewComponent
