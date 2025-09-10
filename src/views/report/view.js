import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, ToggleButton, Checkbox, ScrollPanel, Button } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { StudentModel } from "../../models/base"
import { Col, FormGroup, Row } from "reactstrap"
import SegmentIcon from '@mui/icons-material/Segment';
import EqualizerIcon from '@mui/icons-material/Equalizer';
import PieChartIcon from '@mui/icons-material/PieChart';
import TimelineIcon from '@mui/icons-material/Timeline';

const studenet_model = new StudentModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      student: [],
      loading: true,
      checked: "true",
      checked1: "true",
      checked2: "true",
      categories: [
        { name: '2566', key: 'A' },
        { name: '2565', key: 'M' },
        { name: '2564', key: 'P' },
        { name: '2563', key: 'R' },
        { name: '2562', key: 'R' },
        { name: '2561', key: 'R' },
        { name: '2560', key: 'R' },
        { name: '2559', key: 'R' },

      ],
      selectedCategories: [{ name: 'Marketing', key: 'M' }],
      graph: "bar",


    }

  }
  onCategoryChange = (e) => {
    const { selectedCategories } = this.state;
    let updatedSelectedCategories = [...selectedCategories];

    if (e.checked)
      updatedSelectedCategories.push(e.value);
    else
      updatedSelectedCategories = updatedSelectedCategories.filter(category => category.key !== e.value.key);

    this.setState({ selectedCategories: updatedSelectedCategories });
  };

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let student = await studenet_model.getStudentBy()
      this.setState({
        student: student.data,
        checked: this.state.checked,
        checked1: this.state.checked1,
        checked2: this.state.checked2

      })
    })
  handleChange = (e) => {
    this.setState({
      checked: e.target.value,

    });
  }
  handleChange1 = (e) => {
    this.setState({
      checked1: e.target.value,

    });
  }
  handleChange2 = (e) => {
    this.setState({
      checked2: e.target.value

    });
  }

  render() {
    const { checked, checked1, checked2 } = this.state;
    let male = this.state.student.filter((item) => item.gender === "1")
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = data.datasets[datasetIndex].data[dataIndex]
          this.props.history.push(`/student/view`)
        }
      },
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      scales: {
        x: {
          ticks: {
            color: "black",
            font: {
              weight: 500,
            },
          },
          grid: {
            display: false,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: "black",
          },
          grid: {
            color: "#dee2e6",
            drawBorder: false,
          },
        },
      },
    }
    const data = {
      labels: [
        "โรงเรียน 1",
        "โรงเรียน 2",
        "โรงเรียน 3",
        "โรงเรียน 4",
        "โรงเรียน 5",
        "โรงเรียน 6",
        "โรงเรียน 7",
      ],
      datasets: [
        {
          label: "กลุ่มโรงเรียนที่ 1",
          backgroundColor: "blue",
          data: [65, 59, 80, 81, 56, 55, 40],
        },
      ],
    }
    const data2 = {
      labels: [
        "โรงเรียน 1",
        "โรงเรียน 2",
        "โรงเรียน 3",
        "โรงเรียน 4",
        "โรงเรียน 5",
        "โรงเรียน 6",
        "โรงเรียน 7",
      ],
      datasets: [
        {
          label: "กลุ่มโรงเรียนที่ 2",
          backgroundColor: "blue",
          data: [80, 59, 35, 50, 68, 55, 40],
        },
      ],
    }
    const { categories, selectedCategories } = this.state;

    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component='div' >
            รายงานข้อมูลการใช้จ่ายเงินสะสม
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานข้อมูลการใช้จ่ายเงินสะสม" className={"mt-1"}>
          <Row>
            <Col md={9}>
              <FormGroup>
                <Chart type={this.state.graph} data={data} options={options} />
              </FormGroup>
            </Col>
            <Col md={3}>

              <div className="card">
                <ScrollPanel style={{ width: '100%', height: '400px' }}>
                  <Card>
                    {/* <Card style={{ display: 'flex', justifyContent: 'space-around' }}>
                      <Button onClick={()=>this.setState({graph:"bar"})} className="bg-red-300 border-0" style={{ marginRight: "0.25rem" }}>
                        <SegmentIcon />
                      </Button>
                      <Button onClick={()=>this.setState({graph:"pie"})} className="bg-red-300 border-0" style={{ marginRight: "0.25rem" }}>
                        <EqualizerIcon />
                      </Button>
                      <Button onClick={()=>this.setState({graph:"pie"})} className="bg-red-300 border-0" style={{ marginRight: "0.25rem" }}>
                        <PieChartIcon />
                      </Button>
                      <Button onClick={()=>this.setState({graph:"line"})} className="bg-red-300 border-0">
                        <TimelineIcon />
                      </Button>
                    </Card> */}

                    <div className="flex flex-column gap-3 mt-3">
                      {categories.map((category) => (
                        <div key={category.key} className="flex align-items-center">
                          <Checkbox
                            inputId={category.key}
                            name="category"
                            value={category}
                            onChange={this.onCategoryChange}
                            checked={selectedCategories.some((item) => item.key === category.key)}
                          />
                          <label htmlFor={category.key} className="ml-2">
                            {category.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </Card>
                </ScrollPanel>
              </div>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default withRouter(ViewComponent)
