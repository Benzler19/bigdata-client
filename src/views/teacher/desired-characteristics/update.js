import React from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import Swal from "sweetalert2";
import { Card, Button, InputText, Dropdown, RadioButton } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import { StudentModel } from "../../../models";
import { DesiredCharacteristicsModel } from "../../../models/academic";
import { Padding } from "@mui/icons-material";
const student_model = new StudentModel();
const desired_characteristics_model = new DesiredCharacteristicsModel();
const check_year_term = localStorage.getItem("check_year_term");
const check_year = check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined" ? check_year_term.substring(0, 4) : "";
const check_term = check_year_term != "" && check_year_term != null && check_year_term != undefined && check_year_term != "undefined" ? check_year_term.substring(5, check_year_term.length) : "";
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);

class UpdateComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      studentData: [],
      newDataStudent: [],
      set_desired_characteristics_name_1: "",
      set_desired_characteristics_name_2: "",
      set_desired_characteristics_name_3: "",
      set_desired_characteristics_name_4: "",
      set_desired_characteristics_name_5: "",
      set_desired_characteristics_name_6: "",
      set_desired_characteristics_name_7: "",
      set_desired_characteristics_name_8: "",
      check_ins: 0,
      desired_characteristics_table_uuid: "",
      summary_options_data: [
        { id: 0, value: "ไม่ผ่าน" },
        { id: 1, value: "ผ่าน" },
        { id: 2, value: "ดี" },
        { id: 3, value: "ดีเยี่ยม" },
      ],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code1, code2, code3, code4, code5 } = this.props.match.params;
      let school_table_uuid = localStorage.getItem("check_school_table_uuid");
      let { check_ins } = this.state;
      let studentData = await student_model.getStudentByClasroomId({
        classroom_table_uuid: code1,
      });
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
      if(code3 != "" && code3 != null){
        dataToPass.academic_year_name = code3;
      }
      if(code4 != "" && code4 != null){
        dataToPass.academic_year_term = code4;
      }
      let desiredCharacteristicsData = await desired_characteristics_model.getDesiredCharacteristicsBy(dataToPass);

      if (desiredCharacteristicsData.data != "" && desiredCharacteristicsData.data != null) {
        const newSetData = JSON.parse(desiredCharacteristicsData.data[0].desired_characteristics_data)
        this.setState({
          set_desired_characteristics_name_1: desiredCharacteristicsData.data[0].desired_characteristics_name_1,
          set_desired_characteristics_name_2: desiredCharacteristicsData.data[0].desired_characteristics_name_2,
          set_desired_characteristics_name_3: desiredCharacteristicsData.data[0].desired_characteristics_name_3,
          set_desired_characteristics_name_4: desiredCharacteristicsData.data[0].desired_characteristics_name_4,
          set_desired_characteristics_name_5: desiredCharacteristicsData.data[0].desired_characteristics_name_5,
          set_desired_characteristics_name_6: desiredCharacteristicsData.data[0].desired_characteristics_name_6,
          set_desired_characteristics_name_7: desiredCharacteristicsData.data[0].desired_characteristics_name_7,
          set_desired_characteristics_name_8: desiredCharacteristicsData.data[0].desired_characteristics_name_8,
          desired_characteristics_table_uuid: desiredCharacteristicsData.data[0].desired_characteristics_table_uuid,
          check_ins: 1,
        });
        newSetData.map((item1, index1) => {
          this.state.newDataStudent.push({
            ...item1,
          });
        });
        
        // เริ่มต้น เพิ่มนักเรียนเข้ากลางคัน
        // if (newSetData.length >= studentData.data.length) {
        //   const uniqueInArray1 = newSetData.filter(
        //     (item1) => !studentData.data.some((item2) => item1.student_table_uuid === item2.student_table_uuid)
        //   );
        //   uniqueInArray1.map((item,index) => {
        //     this.state.newDataStudent.push({
        //       ...item,
        //       desired_characteristics_times_1: "3",
        //       desired_characteristics_times_2: "3",
        //       desired_characteristics_times_3: "3",
        //       desired_characteristics_times_4: "3",
        //       desired_characteristics_times_5: "3",
        //       desired_characteristics_times_6: "3",
        //       desired_characteristics_times_7: "3",
        //       desired_characteristics_times_8: "3",
        //     });
        //   })
        // } else if (newSetData.length < studentData.data.length) {
        //   const uniqueInArray1 = studentData.data.filter(
        //     (item1) => !newSetData.some((item2) => item1.student_table_uuid === item2.student_table_uuid)
        //   );
        //   uniqueInArray1.map((item,index) => {
        //     this.state.newDataStudent.push({
        //       ...item,
        //       desired_characteristics_times_1: "3",
        //       desired_characteristics_times_2: "3",
        //       desired_characteristics_times_3: "3",
        //       desired_characteristics_times_4: "3",
        //       desired_characteristics_times_5: "3",
        //       desired_characteristics_times_6: "3",
        //       desired_characteristics_times_7: "3",
        //       desired_characteristics_times_8: "3",
        //     });
        //   })
        // }
        // สิ้นสุด เพิ่มนักเรียนเข้ากลางคัน
        
      } else {
        studentData.data.map((item1, index1) => {
          this.state.newDataStudent.push({
            ...item1,
            desired_characteristics_times_1: "3",
            desired_characteristics_times_2: "3",
            desired_characteristics_times_3: "3",
            desired_characteristics_times_4: "3",
            desired_characteristics_times_5: "3",
            desired_characteristics_times_6: "3",
            desired_characteristics_times_7: "3",
            desired_characteristics_times_8: "3",
          });
        });
      }
      this.setState({
        studentData: this.state.newDataStudent,
        classroom_table_uuid: code1,
        subject_table_uuid: code2,
        period_type: code5,
        loading: false,
      });
    });

  handleSubmit = (e) => {
    e.preventDefault();
    let { studentData, summary_options_data } = this.state
    let newSetData = []
    studentData.map((item,index) => {
      const counter = new Map();
      for(let i = 1; i <=5; i++){
        counter.set(item["desired_characteristics_times_"+i], (counter.get(item["desired_characteristics_times_"+i]) || 0) + 1);
      }

      const sorted = Array.from(counter.entries()).sort((a, b) => b[1] - a[1]);
      this.setState({ sortedNumbers: sorted });
      const mostPopular = [];
      let highestCount = 0;
      sorted.forEach(([number, count]) => {
        if (count >= highestCount) {
          highestCount = count;
          mostPopular.push(number);
        }
      });
      let setSummary = summary_options_data.find(val => val.id === Math.max(...mostPopular)).value
      newSetData.push({
        ...item,
        characteristics: setSummary
      })
    })
    let desiredCharacteristicsObject = {
      desired_characteristics_data: JSON.stringify(newSetData),
      desired_characteristics_table_uuid: this.state.desired_characteristics_table_uuid,
      desired_characteristics_name_1: this.state.set_desired_characteristics_name_1,
      desired_characteristics_name_2: this.state.set_desired_characteristics_name_2,
      desired_characteristics_name_3: this.state.set_desired_characteristics_name_3,
      desired_characteristics_name_4: this.state.set_desired_characteristics_name_4,
      desired_characteristics_name_5: this.state.set_desired_characteristics_name_5,
      desired_characteristics_name_6: this.state.set_desired_characteristics_name_6,
      desired_characteristics_name_7: this.state.set_desired_characteristics_name_7,
      desired_characteristics_name_8: this.state.set_desired_characteristics_name_8,
      academic_year_name: check_year,
      academic_year_term: check_term,
      subject_table_uuid: this.state.subject_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      period_type: this.state.period_type,
      create_by: username,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันเพิ่มรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ is_loading: true }, async () => {
          let res;
          this.state.check_ins === 0
            ? (res = await desired_characteristics_model.insertDesiredCharacteristics(desiredCharacteristicsObject))
            : (res = await desired_characteristics_model.updateDesiredCharacteristicsById(desiredCharacteristicsObject));
          if (res.require) {
            Swal.fire({ title: "บันทึกข้อมูลแล้ว !", icon: "success" });
            this.props.history.goBack();
          } else {
            this.setState({ is_loading: false }, () => {
              Swal.fire({
                title: "เกิดข้อผิดพลาด !",
                text: "ไม่สามารถดำเนินการได้ !",
                icon: "error",
              });
            });
          }
        });
    });
  };

  handleStudentData = (name, e, idx) => {
    let { studentData } = this.state;
    studentData[idx][name] = e.target.value;
    this.setState({ studentData });
  };

  render() {
    const { permission_add } = this.props.PERMISSION;
    const summary_options = [
      { id: 3, value: "3" },
      { id: 2, value: "2" },
      { id: 1, value: "1" },
      { id: 0, value: "0" },
    ];
    return (
      <>
        <Loading show={this.state.loading} />
        <>
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
            <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
              หน้าหลัก
            </Link>
            <Typography component="div" style={{ fontWeight: "bold" }}>
              บันทึกผลคุณลักษณะอันพึงประสงค์
            </Typography>
          </Breadcrumbs>
          <Card title={"บันทึกผลคุณลักษณะอันพึงประสงค์"} className="shadow-3">
            <div style={{ height: "600px", overflow: "auto" }}>
              <table className="table table-bordered" style={{ textAlign: "center" }}>
                <thead>
                  <tr>
                    <TableFixTh rowSpan={2} width={30}>
                      ลำดับ
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={120}>
                      รหัสนักเรียน
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={140}>
                      ชื่อ
                    </TableFixTh>
                    <TableFixTh rowSpan={2} width={140}>
                      นามสกุล
                    </TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 1</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 2</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 3</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 4</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 5</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 6</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 7</TableFixTh>
                    <TableFixTh width={140}>หัวข้อที่ 8</TableFixTh>
                  </tr>
                  <tr>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_1}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_1: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_1}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_2}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_2: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_2}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_3}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_3: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_3}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_4}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_4: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_4}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_5}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_5: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_5}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_6}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_6: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_6}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_7}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_7: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_7}
                      />
                    </TableFixTh>
                    <TableFixTh>
                      <InputText
                        type="text"
                        style={{ height: "2rem", width: "100%" }}
                        className={"p-inputtext-sm "}
                        value={this.state.set_desired_characteristics_name_8}
                        onChange={(e) => {
                          this.setState({
                            set_desired_characteristics_name_8: e.target.value,
                          });
                        }}
                        title={this.state.set_desired_characteristics_name_8}
                      />
                    </TableFixTh>
                  </tr>
                </thead>
                <tbody>
                  {this.state.studentData?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.student_code}</td>
                      <td>{item.first_name}</td>
                      <td>{item.last_name}</td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_1}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_1", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_2}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_2", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_3}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_3", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_4}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_4", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_5}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_5", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_6}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_6", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_7}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_7", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                      <td>
                        <Dropdown
                          style={{ height: "2rem", width: "4rem" }}
                          className={"p-inputtext-sm p-0"}
                          value={item.desired_characteristics_times_8}
                          options={summary_options}
                          onChange={(e) => {
                            this.handleStudentData("desired_characteristics_times_8", e, idx);
                          }}
                          optionLabel="value"
                          optionValue="value"
                          placeholder=""
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: "2rem",
                justifyContent: "end",
              }}
            >
              {permission_add === 1 ? (
                <Button style={{ height: "2.5rem" }} severity="success" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} />
              ) : null}
              <Button
                type=""
                style={{ height: "2.5rem" }}
                severity="danger"
                className={"m-1"}
                onClick={() => this.props.history.goBack()}
                label="ยกเลิก"
              />
            </div>
          </Card>
        </>
      </>
    );
  }
}

export default UpdateComponent;

const TableFixTh = styled.th`
position: sticky;
top: 0;
z-index: 1;
border-top: 1px;
`;
