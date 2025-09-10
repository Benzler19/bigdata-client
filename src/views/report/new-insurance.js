import React from 'react'
import { Link, withRouter } from "react-router-dom"
import Typography from "@mui/material/Typography";
import Card from '@mui/material/Card';
import { DataScroller } from 'primereact/datascroller';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import {Row,Col} from 'reactstrap';
import Divider from '@mui/material/Divider';
import { Loading,Enum } from "../../component/customComponent"

import {ReportInsuranceModel , ReportInsuranceSmsModel} from'../../models/base';
const report_insurance_model = new ReportInsuranceModel()
const report_insurance_sms_model = new ReportInsuranceSmsModel()
class ViewComponent extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            loading:false,
        }
    }
    
    async componentDidMount() {
        this._fetchData();
      }
    
      _fetchData = (params = { pagination: this.state.pagination }) =>{
        this.setState({ loading: true }, async () => {
        const insurance = await report_insurance_model.getReportInsuranceBy()
        const insurancesms = await report_insurance_sms_model.getReportInsuranceSmsBy()
        const mergedata = insurance.data.concat(insurancesms.data)
        this.setState({
            mergedata,
          })
        this.state.loading = false
        }
        )
      }
      

    CardDetail = ()=>{
        const abc = {
            backgroundColor:'red',
            '::after': {
                backgroundColor: 'lightgreen',
                cursor: 'pointer',
            },
        }
        const data = this.state.mergedata
        return (
        <>
        {data?.map((item)=>(
            <div key={item.insurance_table_uuid}><p style={{marginBottom:'0px'}}>{item.insurance_name}</p><p style={{marginBottom:'0px',fontSize:"0.7rem",color:"#C4C4C4"}}>รายละเอียด</p><Divider  sx={{padding:'0px 0px'}}/></div>
        ))}
        </>
        )
        
      }
    render(){
        const data = this.state.mergedata;
        const itemTemplate = (data) => {
            return (
                <div className="col-12" onClick={()=>console.log('sdf')}>
                    <div className="flex flex-column xl:flex-row xl:align-items-start p-4 gap-4">
                        <div className="flex flex-column lg:flex-row justify-content-between align-items-center xl:align-items-start lg:flex-1 gap-4">
                            <div className="flex flex-column align-items-center lg:align-items-start gap-3">
                                <div className="flex flex-column gap-1">
                                    <div className="text-2xl font-bold text-900">{data.insurance_name}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        };
        {console.log(this.props.history)}
        return(
            <>
             <Loading show={this.state.loading} />
             {!this.state.loading ? (
             <>
            <Typography component="div" style={{ fontWeight: "bold",fontSize:"2rem" }}>
            ประกันคุณภาพการศึกษา
          </Typography>
          <Row>
            <Col md={4}>
                <Card>
                    <CardContent sx={{padding:"0px"}}>
                    <Typography sx={{ fontSize: 14,textAlign:'center' }} color="text.secondary" gutterBottom>
                        ประกันคุณภาพ SAR / สมศ.
                    </Typography>
                    <Divider  sx={{padding:'0px 0px'}}/>

                    <div className='overflow-y-hidden ' style={{width:"100%",display:"flex",flexDirection:"column",height:"10rem"}}>
                    <div style={{overflow:"auto",height:"10rem"}}>
                            <ol>
                            {this.CardDetail()}
                            <div><p style={{marginBottom:'0px'}}>รายงานผล SAR 1</p><p style={{marginBottom:'0px',fontSize:"0.7rem",color:"#C4C4C4"}}>รายละเอียด</p><Divider  sx={{padding:'0px 0px'}}/></div>
                            </ol>
                    </div>
                    </div>
                    <Divider  sx={{padding:'0px 0px'}}/>
                    <Typography sx={{ fontSize: 14,textAlign:'end',marginRight:"1rem" }} gutterBottom>
                        View All
                    </Typography>
                    </CardContent>
                </Card>
            </Col>
            <Col md={4}>
                <Card>
                    <CardContent>
                    <Typography sx={{ fontSize: 14,textAlign:'center'  }} color="text.secondary" gutterBottom>
                        แหล่งเรียนรู้ในโรงเรียน
                    </Typography>
                
                     <DataScroller value={data} itemTemplate={itemTemplate} rows={5}  inline scrollHeight="250px" header="Scroll Down to Load More" ></DataScroller>
                    </CardContent>
                </Card>
            </Col>
            <Col md={4}>
                <Card>
                    <CardContent>
                    <Typography sx={{ fontSize: 14,textAlign:'center'  }} color="text.secondary" gutterBottom>
                        แหล่งเรียนรู้ในชุมชน 
                    </Typography>
                
                    </CardContent>
                </Card>
                
            </Col>
          
          </Row>
            </>
            ): null }
            </>
        
        )
    }



}



export default withRouter(ViewComponent);

