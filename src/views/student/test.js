import React, { Component } from 'react';
import { Prompt, Link } from 'react-router-dom';
import Swal from 'sweetalert2';


class FormComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: '',
      isDataChanged: false,
    };
  }

  handleChange = (event) => {
    this.setState({
      formData: event.target.value,
      isDataChanged: true,
    });
  };
  componentDidUpdate() {
    if (!this.state.isDataChanged) {
      this.setState({ isDataChanged: true });
    }
  }
  render() {
    return (
      <div>
        <Prompt
          when={this.state.isDataChanged}
          message="You have unsaved changes. Are you sure you want to leave?"
        />
        <input
          type="text"
          value={this.state.formData}
          onChange={this.handleChange}
        />
        {console.log(this.state.isDataChanged)}
        <Link to="/other-page" onClick={this.handleLinkClick}>
          Go to Other Page
        </Link>
      </div>
    );
  }
}

export default FormComponent;