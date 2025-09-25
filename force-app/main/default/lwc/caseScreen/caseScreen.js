import { LightningElement, track } from 'lwc';
import getFamilyPicklist from '@salesforce/apex/CaseHelperController.getFamilyPicklist';
import getProductNames from '@salesforce/apex/CaseHelperController.getProductNames';
import getIssueTypes from '@salesforce/apex/CaseHelperController.getIssueTypes';
import getRelevantArticles from '@salesforce/apex/CaseHelperController.getRelevantArticles';
import createCaseRecord from '@salesforce/apex/CaseHelperController.createCaseRecord';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class CaseScreen extends LightningElement {
    @track familyOptions = [];
    @track productOptions = [];
    @track issueOptions = [];
    @track articles = [];

    selectedFamily = '';
    selectedProduct = '';
    selectedIssue = '';

    disableProduct = true;
    disableIssue = true;

    connectedCallback(){
        this.loadFamilies();
    }

    loadFamilies(){
        getFamilyPicklist()
            .then(data => this.familyOptions = data.map(f => ({label:f, value:f})))
            .catch(error => console.error(error));
    }

    handleFamilyChange(event){
        this.selectedFamily = event.detail.value;
        this.selectedProduct = '';
        this.selectedIssue = '';
        this.disableProduct = false;
        this.disableIssue = true;
        this.productOptions = [];
        this.issueOptions = [];
        this.articles = [];

        getProductNames({family: this.selectedFamily})
            .then(data => this.productOptions = data.map(p => ({label:p,value:p})))
            .catch(error => console.error(error));

        this.fetchArticles();
    }

    handleProductChange(event){
        this.selectedProduct = event.detail.value;
        this.selectedIssue = '';
        this.disableIssue = false;
        this.issueOptions = [];
        this.articles = [];

        getIssueTypes({product: this.selectedProduct})
            .then(data => this.issueOptions = data.map(i => ({label:i,value:i})))
            .catch(error => console.error(error));

        this.fetchArticles();
    }

    handleIssueChange(event){
        this.selectedIssue = event.detail.value;
        this.fetchArticles();
    }

    fetchArticles(){
        getRelevantArticles({
            family: this.selectedFamily,
            product: this.selectedProduct,
            issue: this.selectedIssue
        })
        .then(result => this.articles = result)
        .catch(error => console.error(error));
    }

    get isButtonDisabled(){
        return !(this.selectedFamily && this.selectedProduct && this.selectedIssue);
    }

    createCase(){
        createCaseRecord({
            family: this.selectedFamily,
            product: this.selectedProduct,
            issue: this.selectedIssue
        })
        .then(caseId => {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Success',
                message: 'Case created! Id: '+caseId,
                variant: 'success'
            }));
            this.selectedFamily = '';
            this.selectedProduct = '';
            this.selectedIssue = '';
            this.disableProduct = true;
            this.disableIssue = true;
            this.productOptions = [];
            this.issueOptions = [];
            this.articles = [];
        })
        .catch(error => this.dispatchEvent(new ShowToastEvent({
            title: 'Error',
            message: error.body.message,
            variant: 'error'
        })));
    }
}
