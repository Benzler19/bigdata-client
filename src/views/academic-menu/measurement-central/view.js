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
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { TitleModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const title_model = new TitleModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      room: [],
      loading: true,
      school_table_uuid: "",
      school_group_table_uuid: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let title = await title_model.getTitleBy()
      this.setState({
        learning_sub_group:title.eNum.learning_sub_group_enum,
        loading: false,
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
          const res = 'await schedule_model.deleteScheduleById({ schedule_table_uuid : code })'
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

  render() {
    const learningSubGroup = [
      {id: '1', name: 'กลุ่มสาระการเรียนรู้ภาษาไทย'},
      {id: '2', name: 'กลุ่มสาระการเรียนรู้คณิตศาสตร์'},
      {id: '3', name: 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์'},
      {id: '4', name: 'กลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนา และวัฒนธรรม'},
      {id: '5', name: 'กลุ่มสาระการเรียนรู้สุขศึกษาและพลศึกษา'},
      {id: '6', name: 'กลุ่มสาระการเรียนรู้ศิลปะ'},
      {id: '7', name: 'กลุ่มสาระการเรียนรู้การงานอาชีพและเทคโนโลยี'},
      {id: '8', name: 'กลุ่มสาระการเรียนรู้ภาษาต่างประเทศ'},
    ];
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl p-inputtext-sm"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
      </div>
    )
    const cities = [
      { name: 'ใช้งาน', code: 'NY' },
      { name: 'ร่าง', code: 'RM' },
      { name: 'ปิดการใช้งาน', code: 'LDN' },
  ];
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_add,
    } = this.props.PERMISSION
    let items = []
    const rowSelect = (e) => {
      console.log(e)
      this.props.history.push(
        `/measurement-central/view-source/${e.data.id}`
      );
      this.setState({
        selected_source: e.data,
      })
     }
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
          <Typography component="div" style={{ fontWeight: "bold" }}>ตัวชี้วัดและสาระการเรียนรู้แกนกลาง</Typography>
        </Breadcrumbs>
        <Card title="ตัวชี้วัดและสาระการเรียนรู้แกนกลาง" className={"shadow-3"}>
          <DataTable
            value={learningSubGroup}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header}
            selectionMode="single" // You can use "single" or "multiple" for selection mode
            selection={this.state.selected_source}
            onSelectionChange={(e) =>
              this.setState({ selected_source: e.value })
            }
            onRowSelect={rowSelect}
            size={"small"}
            className="datatable-responsive"
            responsiveLayout="scroll"
            emptyMessage="ไม่พบกลุ่มสาระ."
          >
            <Column body = {(row,idx)=> idx.rowIndex+1} header="ลำดับที่"></Column>
            <Column field="name" sortable header="กลุ่มสาระ"></Column>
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
                      this.setState({ idSet: rowData.id })
                    }}
                    aria-controls="popup_menu"
                    aria-haspopup
                  />
                </div>
              )}
            />
          </DataTable>
        </Card>
      </>
    )
  }
}

export default ViewComponent
