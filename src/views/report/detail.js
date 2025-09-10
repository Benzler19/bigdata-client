import React from "react"
import { Link } from "react-router-dom"
import { Card, Chart } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Col, FormGroup, Row } from "reactstrap"
class Detail extends React.Component {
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
      this.setState({})
    })

  render() {
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex;
          const dataIndex = element[0].index;
          const clickedData = data.datasets[datasetIndex].data[dataIndex];
          this.props.history.push(`/report/detail`)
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
      labels: ["January", "February", "March", "April", "May", "June", "July"],
      datasets: [
        {
          label: "จำนวนค่าใช้จ่าย",
          backgroundColor: "blue",
          data: [65, 59, 80, 81, 56, 55, 40],
        },
      ],
    }
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link style={{ textDecoration: "none" }} to="/">
            Home
          </Link>
          <Link style={{ textDecoration: "none" }} to="/report">
            Report
          </Link>
          <Typography component='div' >
            Detail
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"รายละเอียด"}>
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={6}>
                    <FormGroup>
                      <Chart type="bar" data={data} options={options} />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Card>
        </form>
      </>
    )
  }
}

export default Detail
