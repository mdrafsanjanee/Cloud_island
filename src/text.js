// Some words are spelled out so the voice says them well. Captions show the normal spelling.
const SPELLED = [['E C 2', 'EC2'], ['A M I', 'AMI'], ['A R N', 'ARN'], ['I A M', 'IAM'], ['S E S', 'SES'], ['Dynamo D B', 'DynamoDB'],
  ['S 3', 'S3'], ['I D', 'ID'], ['M B', 'mb'], ['C P', 'cp'], ['L S', 'ls'], ['File b', 'fileb'], ['t3 micro', 't3.micro'], ['s3 colon slash slash', 's3://']];

export const shown = (text) => SPELLED.reduce((out, [spoken, written]) => out.replace(new RegExp(`\\b${spoken}\\b`, 'g'), written), text);
