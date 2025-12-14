import numpy as np
import pickle
from keras.models import load_model, Model
from keras.layers import Input
from keras.preprocessing.sequence import pad_sequences

# Load trained Seq2Seq model
trained_model = load_model("rnn_seq2seq_model.keras")

# Load tokenizers
with open("encoder_tokenizer.pkl", "rb") as f:
    encoder_tokenizer = pickle.load(f)

with open("decoder_tokenizer.pkl", "rb") as f:
    decoder_tokenizer = pickle.load(f)

# Constants
max_encoder_seq_length = 50
max_decoder_seq_length = 50
latent_dim = 512

# Build encoder inference model
encoder_inputs = Input(shape=(None,), name="encoder_input_infer")
encoder_embedding_layer = trained_model.get_layer("embedding")
encoder_lstm_layer = trained_model.get_layer("lstm")

enc_emb_inf = encoder_embedding_layer(encoder_inputs)
_, state_h_enc, state_c_enc = encoder_lstm_layer(enc_emb_inf)
encoder_states = [state_h_enc, state_c_enc]

encoder_model = Model(encoder_inputs, encoder_states)

# Build decoder inference model
decoder_inputs = Input(shape=(None,), name="decoder_input_infer")
decoder_state_input_h = Input(shape=(latent_dim,), name="decoder_state_input_h")
decoder_state_input_c = Input(shape=(latent_dim,), name="decoder_state_input_c")
decoder_states_inputs = [decoder_state_input_h, decoder_state_input_c]

decoder_embedding_layer = trained_model.get_layer("embedding_1")
decoder_lstm_layer = trained_model.get_layer("lstm_1")
decoder_dense = trained_model.get_layer("dense")

dec_emb = decoder_embedding_layer(decoder_inputs)
decoder_outputs, state_h_dec, state_c_dec = decoder_lstm_layer(dec_emb, initial_state=decoder_states_inputs)
decoder_states = [state_h_dec, state_c_dec]
decoder_outputs = decoder_dense(decoder_outputs)

decoder_model = Model(
    [decoder_inputs] + decoder_states_inputs,
    [decoder_outputs] + decoder_states
)

# Function to generate reply using encoder-decoder inference
def generate_reply(input_text):
    input_seq = encoder_tokenizer.texts_to_sequences([input_text])
    input_seq = pad_sequences(input_seq, maxlen=max_encoder_seq_length, padding="post")
    states_value = encoder_model.predict(input_seq)

    target_seq = np.zeros((1, 1))
    target_seq[0, 0] = decoder_tokenizer.word_index.get("sos", 1)  # Default to 1 if 'sos' missing

    stop_condition = False
    decoded_sentence = ""

    while not stop_condition:
        output_tokens, h, c = decoder_model.predict([target_seq] + states_value)
        sampled_token_index = np.argmax(output_tokens[0, -1, :])
        sampled_word = decoder_tokenizer.index_word.get(sampled_token_index, "")

        if sampled_word == "eos" or len(decoded_sentence.split()) > max_decoder_seq_length:
            stop_condition = True
        else:
            decoded_sentence += " " + sampled_word

        target_seq = np.zeros((1, 1))
        target_seq[0, 0] = sampled_token_index
        states_value = [h, c]

    return decoded_sentence.strip()


# Function to refine the raw reply with tone + department
def refine_response(generated_reply, tone: str, department: str):
    tone = tone.lower().strip()
    department = department.lower().strip()

    tone_prefixes = {
        "empathetic": "We understand your concern. ",
        "formal": "Kindly note that ",
        "assertive": "Please be advised that ",
        "friendly": "Hey, just letting you know - ",
        "professional": "Thank you for bringing this to our attention.",
        "apologetic": "We sincerely apologize. "
    }

    department_suffixes = {
        "hr": " Our HR team is here to support you.",
        "it support": " The IT department will look into this promptly.",
        "administration": " We will escalate this to the administration team.",
        "finance": " Our finance team is reviewing the matter.",
        "payroll": " payroll Operations will coordinate the next steps.",
        "legal": " The legal team is being informed appropriately."
    }

    prefix = tone_prefixes.get(tone, "")
    suffix = department_suffixes.get(department, "")

    return f"{prefix}{generated_reply}{suffix}"