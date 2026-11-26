package edu.isgb.pizzapetesbackend.dto;

public class CheckoutRequest {

    private String modeRecuperation;
    private String nomClient;
    private String telephoneClient;
    private String notes;

    public CheckoutRequest() {
    }

    public String getModeRecuperation() {
        return modeRecuperation;
    }

    public void setModeRecuperation(String modeRecuperation) {
        this.modeRecuperation = modeRecuperation;
    }

    public String getNomClient() {
        return nomClient;
    }

    public void setNomClient(String nomClient) {
        this.nomClient = nomClient;
    }

    public String getTelephoneClient() {
        return telephoneClient;
    }

    public void setTelephoneClient(String telephoneClient) {
        this.telephoneClient = telephoneClient;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}