# Fix the regex pattern in server.py
with open('backend/server.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the problematic pattern
# We need to be careful with the actual newlines in the file
content = content.replace(
    "cleaned_response = re.sub(r'^```.*?\n', '', cleaned_response, flags=re.MULTILINE)",
    "cleaned_response = re.sub(r'^```.*$', '', cleaned_response, flags=re.MULTILINE)"
)

with open('backend/server.py', 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixed the regex pattern in server.py')