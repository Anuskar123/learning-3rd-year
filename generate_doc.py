import docx
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

doc = docx.Document()

def add_header(text, size=16, bold=True, align='CENTER'):
    p = doc.add_paragraph()
    if align == 'CENTER': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif align == 'LEFT': p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.bold = bold

def add_paragraph(text, bold=False, italic=False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    return p

# TITLE
add_header('CSY3010 Media Technology_MOCK_TEST 25/26', size=16)
add_header('Time-Constrained Assessment', size=14, bold=False)

# STUDENT ID
p = doc.add_paragraph()
p.add_run('\nStudent ID: ___________________________').bold = True

# INSTRUCTIONS
add_header('Brief:', size=12, align='LEFT')
doc.add_paragraph('Please enter your student ID above. All four questions are compulsory.')
doc.add_paragraph('For all questions, marks can be given for showing the working out, you are advised therefore to include this. You have a time limit of 120 minutes to answer the questions. This is a closed book assessment; therefore, the use of the internet, computer, phone, textbook, calculator, or any other information source is NOT permitted.')
doc.add_paragraph('The University of Northampton Policy on Academic Misconduct and Plagiarism will be strictly implemented.')

# SCORE TABLE
doc.add_paragraph()
add_paragraph('Score (for Marker only):').bold = True
table = doc.add_table(rows=6, cols=2)
table.style = 'Table Grid'
data = [('Q1', '(25 marks)'), ('Q2', '(25 marks)'), ('Q3', '(25 marks)'), ('Q4', '(25 marks)'), ('Total', '')]
# Make header row conceptually
table.rows[0].cells[0].text = 'Section'
table.rows[0].cells[1].text = 'Marks'
for i, (sec, mk) in enumerate(data):
    row = table.rows[i+1].cells
    row[0].text = sec
    row[1].text = mk
doc.add_paragraph()
doc.add_page_break()

# QUESTION 1
add_header('Q1. Lossless encoding and compression (25 marks)', size=14, align='LEFT')
doc.add_paragraph('You are given a string: ina mina nami mina')
doc.add_paragraph('1. Use Huffman method to encode the string in Binary. Give the coding table, the Binary result, and the compression ratio (compared with 8-bit ASCII coding). (10 marks)')
doc.add_paragraph('2. Use LZW coding method to compress the same string ina mina nami ina. (10 marks)')
doc.add_paragraph('3. Discuss the advantages and disadvantages of using Huffman coding method to compress the string ina mina nami ina. (5 marks)')
doc.add_page_break()

# QUESTION 2
add_header('Q2 Spatial filtering (25 marks)', size=14, align='LEFT')
doc.add_paragraph('We take a group of 9 pixels from an image and their brightness values are shown above. A spatial filter is applied to this pixel group through a correlation operation.')
doc.add_paragraph('1. What would be the new brightness value at the marked location (where the current brightness value is 12)? (5 marks)')
doc.add_paragraph('2. If we apply this filter to the entire image, what would be the effect? (5 marks)')
doc.add_paragraph('3. What could be the issue when we apply this filter on the edges of an image? What would be your solutions to address this issue? What are the new values if we pad zero around the edge pixels? (15 marks)')
doc.add_paragraph()

add_paragraph('The brightness value of 9 pixels from an image (left), and the filter (right):', bold=True)
p_tables = doc.add_table(rows=3, cols=5) # 3x3 + space + 3x3
p_tables.style = 'Table Grid'

t1_vals = [['1', '10', '5'], ['2', '12', '6'], ['2', '4', '10']]
t2_vals = [['1/16', '2/16', '1/16'], ['2/16', '4/16', '2/16'], ['1/16', '2/16', '1/16']]

for i in range(3):
    cells = p_tables.rows[i].cells
    # First table
    cells[0].text = t1_vals[i][0]
    cells[1].text = t1_vals[i][1]
    cells[2].text = t1_vals[i][2]
    # Space
    cells[3].text = '   --->   '
    # Second table
    cells[4].text = t2_vals[i][0] + ', ' + t2_vals[i][1] + ', ' + t2_vals[i][2]

doc.add_page_break()

# QUESTION 3
add_header('Q3: Graphics Manipulation and Concept of Image (25 marks)', size=14, align='LEFT')
doc.add_paragraph('1) Normally a pixel on an LCD display is made of three equally sized R, G, and B subpixels. The image below shows the subpixel arrangement (RGBG) used in a modern LCD display. Describe the reason(s) behind this design. (10 marks)')
add_paragraph('[ Insert Image of RGBG Subpixel Arrangement Here ]', italic=True).alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.add_paragraph()

doc.add_paragraph('2) Rajeev applies the following manipulations in homogeneous matrix form to his image. Discuss what manipulations are applied to the image in the correct order. Elaborate each manipulation in the details. (10 marks)')

matrix_text = """[  x'  ]   [ 1  0  30 ]   [ 7  0  0 ]   [ cosθ  -sinθ  0 ]   [ x ]
[  y'  ] = [ 0  1  10 ] × [ 0  2  0 ] × [ sinθ   cosθ  0 ] × [ y ]
[  1   ]   [ 0  0   1 ]   [ 0  0  1 ]   [  0      0    1 ]   [ 1 ]"""

p_matrix = doc.add_paragraph(matrix_text)
p_matrix.runs[0].font.name = 'Courier New' # Monospace for alignment
add_paragraph('where θ = (π * 9) / 180', italic=True)
doc.add_paragraph()

doc.add_paragraph('3) Discuss the key reasons behind interlacing the video contents while transmitting the data from one end to another. (5 marks)')
doc.add_page_break()

# QUESTION 4
add_header('Q4: Graphics Manipulation and Concept of Image (25 marks)', size=14, align='LEFT')
doc.add_paragraph('1) Mani ram enhanced a grayscale image. The histograms of the original and processed images are shown below. Describe what changes have been made to the image in each process1 and process 2. Has any of the processes led to irreversible distortion to the image? If so, please explain. (15 marks)')
add_paragraph('[ Insert Image of Original Histogram Here ]', italic=True).alignment = WD_ALIGN_PARAGRAPH.CENTER
add_paragraph('[ Insert Image of Process 1 Histogram Here ]', italic=True).alignment = WD_ALIGN_PARAGRAPH.CENTER
add_paragraph('[ Insert Image of Process 2 Histogram Here ]', italic=True).alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.add_paragraph()

doc.add_paragraph('2) Mani ram chooses a colour with the RGB value of (188, 130, 95) for a logo design. He then decides to fully saturate this colour to make it more \'vivid\'. How would you manipulate the RGB value to achieve the task? Writing down the new RGB value. (10 marks)')
doc.add_paragraph()

add_header('*** End of question sheet ***', size=12, align='CENTER')

out_path = r'c:\Users\DEII\Downloads\learning-3rd year\CSY3010_Mock_Test_Formatted_V2.docx'
doc.save(out_path)
print('Successfully generated Word document at:', out_path)
