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
import { Loading } from '../../../component/customComponent'
import { StaffModel, RegaliaModel, PeriodModel } from "../../../models/base"
import { Row } from "reactstrap"
const staff_model = new StaffModel()
const regalia_model = new RegaliaModel()
const period_model = new PeriodModel()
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
      let user_local = localStorage.getItem('session-user')
      let { staff_table_uuid } = JSON.parse(user_local) ? JSON.parse(user_local) : ''
      let { code } = this.props.match.params
      const staff = await staff_model.getStaffBy()
      const period = await period_model.getPeriodById({ staff_table_uuid: code ? code : staff_table_uuid })
      const group_data = period.data.reduce((result, item) => {
        const { subject_code, subject_name, classroom_name, classroom_table_uuid, subject_table_uuid, create_date, academic_year_name, academic_year_term, } = item;
        const exist_item = result.find((group) =>
          group.classroom_name === classroom_name &&
          group.subject_code === subject_code &&
          group.academic_year_name === academic_year_name &&
          group.academic_year_term === academic_year_term);
        if (!exist_item) {
          result.push({ subject_code, subject_name, classroom_name, classroom_table_uuid, subject_table_uuid, create_date, academic_year_name, academic_year_term });
        }
        return result;
      }, []);
      let group_data_filter = group_data.filter(item => item.subject_code != '')
      this.setState({
        staff: staff.data,
        group_data,
        group_data_filter
      })
      this.state.loading = false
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
            const res = await staff_model.deleteStaffById({ staff_table_uuid: code })
            const res_regalia = await regalia_model.deleteRegaliaById({
              staff_table_uuid: code
            })
            if (res.require && res_regalia.require) {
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
          })
      }
    )
  }
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  formatDate = (rowData) => {
    const createDate = new Date(rowData.create_date);
    createDate.setUTCHours(createDate.getUTCHours() + 7);
    const createYear = createDate.getFullYear();

    return createYear;
  };

  onRowSelect = (event) => {
    this.props.history.push(
      `/sub-class-time/insert/${event.data.classroom_table_uuid}/${event.data.subject_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {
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
    )
    const { permission_view, permission_add } = this.props.PERMISSION
    let items = []
    if (permission_add == '1') {
      items.push({
        label: 'เพิ่มเวลาเรียน',
        icon: 'pi pi-user-plus',
        command: () => {
          this.props.history.push(`/sub-class-time/insert/${this.state.idSet}/${this.state.idSet1}`);
        }
      })
    }

    if (permission_view == '1') {
      items.push({
        label: 'ประวัติการเช็คชื่อ',
        icon: 'pi pi-plus',
        command: () => {
          this.props.history.push(`/sub-class-time/check_time/${this.state.idSet}/${this.state.idSet1}`);
        }
      })
    }

    if (permission_view == '1') {
      items.push({
        label: 'สรุปผลการเช็คชื่อ',
        icon: 'pi pi-check',
        command: () => {
          this.props.history.push(`/sub-class-time/summary/${this.state.idSet}/${this.state.idSet1}`);
        }
      })
    }

    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
          >
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/" >
              หน้าหลัก
            </Link>
            <Typography component='div' style={{ fontWeight: "bold" }}>
              ข้อมูลเวลาเรียน
            </Typography>
          </Breadcrumbs>
          <Card title="ข้อมูลเวลาเรียน" className={"shadow-3 mt-3"}>
            <Row>
              <DataTable
                value={this.state?.group_data_filter}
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
                <Column field="" header="ลำดับ" sortable body={(row, idx) => idx.rowIndex + 1}></Column>
                <Column field="subject_name" sortable header="วิชา" ></Column>
                <Column field="subject_code" sortable header="รหัสวิชา" ></Column>
                <Column field="classroom_name" sortable header="ห้องเรียน" ></Column>
                <Column
                  header="ปีการศึกษา"
                  sortable
                  body={(rowData) => `${rowData.academic_year_name}/${rowData.academic_year_term}`}
                />
                {/* <Column field="create_date" header="ภาคเรียน" ></Column> */}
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
                            idSet: rowData.classroom_table_uuid,
                            idSet1: rowData.subject_table_uuid,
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
      </>
    )
  }
}

export default ViewComponent
