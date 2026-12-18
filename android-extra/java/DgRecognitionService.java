package com.dg.assistente;

import android.content.Intent;
import android.speech.RecognitionService;

/* Exigido pelo Android para apps assistentes. Não é usado para ditado. */
public class DgRecognitionService extends RecognitionService {
    @Override
    protected void onStartListening(Intent recognizerIntent, Callback listener) {
        try { listener.error(android.speech.SpeechRecognizer.ERROR_CLIENT); } catch (Exception e) { }
    }

    @Override
    protected void onCancel(Callback listener) { }

    @Override
    protected void onStopListening(Callback listener) { }
}
