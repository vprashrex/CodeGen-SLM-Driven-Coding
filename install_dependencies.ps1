$pythonScriptPath = ".\api\download_model.py"
$requirementsFilePath = ".\requirements.txt"

python $pythonScriptPath
pip install -r $requirementsFilePath

# installing llama-cpp-python

# Set CMAKE_ARGS environment variable
$env:CMAKE_ARGS = "-DLLAMA_BLAS=ON -DLLAMA_BLAS_VENDOR=OpenBLAS"

pip install llama-cpp-python