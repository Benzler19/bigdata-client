import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import {
  Card,
  Button,
} from "primereact"
import { Col, Row } from "reactstrap"
import Breadcrumbs from '@mui/material/Breadcrumbs';
import styled from 'styled-components';
import Typography from '@mui/material/Typography';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import dateFormat from "../../../utils/date-format";
import { Loading } from "../../../component/customComponent"
import { TeacherTimeModel, StaffModel, ClassroomModel } from "../../../models/base"
const staff_model = new StaffModel()
const teacher_time_model = new TeacherTimeModel()
const classroom_model = new ClassroomModel()
const check_year_term = localStorage.getItem("check_year_term")
const check_year = check_year_term.substring(0,4)
const check_term = check_year_term.substring(5,check_year_term.length)
class ViewComponent extends React.Component {

  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      teacher_time: [],
      dataStatus: [],
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code1, code2 } = this.props.match.params
      let staff = await staff_model.getStaffBy();
      let dataToPass = {};
      if (code1 != "" && code1 != null) {
        dataToPass.classroom_table_uuid = code1;
      }
      if (code2 != "" && code2 != null) {
        dataToPass.subject_table_uuid = code2;
      }
      if (check_year != "" && check_year != null && check_year != "unde") {
        dataToPass.academic_year_name = check_year;
      }
      if (check_term != "" && check_term != null && check_term != "ined") {
        dataToPass.academic_year_term = check_term;
      }

      let classroomById = await classroom_model.getClassroomById({ classroom_table_uuid: code1 })
      let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy(dataToPass)
      let summary = await teacher_time_model.getTeacherTimeSummaryBy(dataToPass)
      let teacher_classroom = await teacher_time_model.getTeacherTimeSubjectBy(dataToPass)
      // let teacher_time = await teacher_time_model.getTeacherTimeSubjectBy({
      //   classroom_table_uuid: code1,
      //   subject_table_uuid: code2,
      //   academic_year_name: check_year,
      //   academic_year_term: check_term,
      // });
      // let summary = await teacher_time_model.getTeacherTimeSummaryBy({ 
      //   classroom_table_uuid: code1, 
      //   subject_table_uuid: code2,
      //   academic_year_name: check_year,
      //   academic_year_term: check_term,
      //  })


      if(teacher_time.data != "" && teacher_time.data != null){
        let data = teacher_time.data?.map((item, idx) => ({
          ...item,
          total_summary: summary.data?.map((item2) => { return item2.status_std }
          )
        }));
        let dataCheckTime = JSON.parse(data[0].check_time_data)
        let new_data = dataCheckTime?.map((item, idx) => ({
          ...item,
          total_summary: summary.data?.map((item2) => { return item2.status_std[idx] }
          )
        }));
        this.setState({
          teacher_time: new_data,
        })
      } else {
        this.props.history.goBack()
      }
      const { classroom_name } = classroomById.data[0]
      this.setState({
        summary: summary.data,
        teacher_classroom: teacher_classroom.data,
        staff: staff.data,
        classroom_name,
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
            const res = await teacher_time_model.deleteTeacherTimeById({
              teacher_time_table_uuid: code,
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
          })
      }
    );
  };
  _changeSelected(val, name) {
    var state = this.state
    state[name] = val.value
    this.setState({
      ...state,
    })
  }

  formatDate = (rowData) => {
    let yearData = parseInt(dateFormat.toFormat(rowData.create_date, "YYYY")) + 543
    return (
      dateFormat.toFormat(rowData.create_date, "DD/MM/" + yearData)
    )
  }

  handleStatusChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].statusStudent = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };
  handleDiscriptionChange = (e, rowIndex) => {
    const { teacher_time } = this.state;
    const updatedTeacherTime = [...teacher_time];
    updatedTeacherTime[rowIndex].desctiption = e.target.value;
    this.setState({ teacher_time: updatedTeacherTime });
  };

  formatDate = (createDate) => {
    const date = new Date(createDate);
    const formattedDate = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear() + 543}`;
    return formattedDate;
  }


  onRowSelect = (event) => {
    this.props.history.push(
      `/sub-class-time/detail/${event.data.teacher_time_table_uuid}/${event.data.classroom_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  render() {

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
            <Button
              className="p-button-text p-0"
              style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
              onClick={() => this.props.history.goBack()}
            >
              ข้อมูลเวลาเรียน
            </Button>
            <Typography component='div' style={{ fontWeight: "bold" }}>
              รายละเอียดข้อมูลสรุปผลการเข้าเรียน
            </Typography>
          </Breadcrumbs>
          <Card title={`รายละเอียดสรุปผลการเข้าเรียน ห้อง${this.state.classroom_name}`} className={"shadow-3"}>
            <Row>
              <Col md={12}>
                <Row>
                  <div style={{ overflow: "auto"}}>
                    <table style={{ border: "1px solid black" }}>
                      <thead>
                        <tr style={{ border: "1px solid black" }}>
                          <CustomTh width={80} style={{ border: "1px solid black" }} rowSpan="2">ลำดับ</CustomTh>
                          <CustomTh width={200} rowSpan="2">ชื่อ - นามสกุล</CustomTh>
                          {this.state.teacher_classroom?.map((rowData, index) => (
                            <CustomTh width={100} key={index} style={{ border: "1px solid black" }}>
                              {dateFormat.toFormat(rowData.checkname_day,"DD/MM/YYYY")}
                            </CustomTh>
                          ))}
                        </tr>
                        <tr>
                          {this.state.teacher_classroom?.map((rowData, index) => (
                            <CustomTh width={100} key={index} style={{ border: "1px solid black" }}>
                              {rowData.checkname_time}
                            </CustomTh>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {this.state.teacher_time?.map((rowData, index) => (
                          <tr key={index + 1} style={{ border: "1px solid black" }}>
                            <CustomTd style={{ border: "1px solid black" }}>{index + 1}</CustomTd>
                            <CustomNameTd>{rowData.first_name + " " + rowData.last_name}</CustomNameTd>
                            {rowData.total_summary.map((item, idx) => (
                              <CustomStatusTd key={idx}>
                                {item === 'Come' ? 'มา' : item === 'Late' ? 'สาย' : item === 'Absent' ? 'ขาด' : item === 'Leave' ? 'ลา' : item}
                              </CustomStatusTd>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Row>
              </Col>
            </Row>
          </Card>
          <div
            style={{
              display: "flex",
              justifyContent: "end",
            }}
          >
            <Button
              type="button"
              severity="danger"
              className={"m-1"}
              label="ย้อนกลับ"
              onClick={() => this.props.history.goBack()}
            />
          </div>

        </>
      </>
    )
  }
}

export default ViewComponent
const CustomTd = styled.td`
  border: 1px solid black;
  text-align: center;

  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`;

const CustomStatusTd = styled.td`
  text-align: center;
  border: 1px solid black;
  
  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`;

const CustomNameTd = styled.td`
  border: 1px solid black;
  width: auto;
  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`;

const CustomTh = styled.th`
  text-align: center;

  @media (max-width: 950px) {
    font-size: 12px;
  }
  @media (max-width: 500px) {
    font-size: 10px;
  }
  @media (max-width: 400px) {
    font-size: 9px;
  }
`;

