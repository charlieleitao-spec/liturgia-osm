"""Correções pontuais de transcrição para o Santoral e os Ofícios OSM."""
import re

REPLACEMENTS = {
    'omprometeram- se': 'comprometeram-se',
    'Refugiaram- se': 'Refugiaram-se',
    'Emília- Romanha': 'Emília-Romanha',
    'caracteriza- se': 'caracteriza-se',
    'originou- se': 'originou-se',
    'retirou- se': 'retirou-se',
    'Fizeram- no': 'Fizeram-no',
    'transformarse- á': 'transformar-se-á',
    'perdoai- vos': 'perdoai-vos',
    'humilhou- se': 'humilhou-se',
    'António': 'Antônio',
    'colónia': 'colônia',
    'Ala-banti': 'Alabanti',
    'Fé.Fundou': 'Fé. Fundou',
    'coração.Ant.2': 'coração.\nAnt. 2',
    'semana corrente .': 'semana corrente.',
    'misericórdia !': 'misericórdia!',
    'cf.Jo5,39;2Tm3,14-15a': 'cf. Jo 5,39; 2Tm 3,14-15a',
}
# Limites explícitos protegem palavras já corretas e hifens de rubricas e respostas.
PATTERN = re.compile(r'(?<!\w)(?:' + '|'.join(map(re.escape, REPLACEMENTS)) + r')(?!\w)')


def correct_office_transcription(text):
    return PATTERN.sub(lambda match: REPLACEMENTS[match[0]], text)
