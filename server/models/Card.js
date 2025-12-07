class Card {
  constructor({ id, name, nameEs, image, description, audioPhrase }) {
    this.id = id;
    this.name = name;
    this.nameEs = nameEs;
    this.image = image;
    this.description = description || '';
    this.audioPhrase = audioPhrase || '';
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      nameEs: this.nameEs,
      image: this.image,
      description: this.description,
      audioPhrase: this.audioPhrase
    };
  }

  static fromJSON(json) {
    return new Card(json);
  }
}

module.exports = Card;
